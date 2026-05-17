"use client";

import { useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Car,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clapperboard,
  HeartPulse,
  ListChecks,
  Palette,
  Plus,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  WalletCards,
} from "lucide-react";
import { completeOnboarding } from "@/lib/db/onboarding";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FixedExpenseDraft = {
  id: string;
  name: string;
  amount: string;
};

type CategoryDraft = {
  id: string;
  icon: string;
  name: string;
  color: string;
};

type OnboardingDraft = {
  step: number;
  income: string;
  fixedExpenses: FixedExpenseDraft[];
  categories: CategoryDraft[];
};

const STORAGE_KEY = "lazy-ledger:onboarding";
const STORAGE_EVENT = "lazy-ledger:onboarding-updated";

const popularCategories = [
  { icon: "🍜", name: "อาหาร", color: "#6B84D6", Icon: Utensils },
  { icon: "🛒", name: "ช้อปปิ้ง", color: "#C49A7A", Icon: ShoppingBag },
  { icon: "🚗", name: "เดินทาง", color: "#7FA7A1", Icon: Car },
  { icon: "🎬", name: "บันเทิง", color: "#8B7CC4", Icon: Clapperboard },
  { icon: "💊", name: "สุขภาพ", color: "#5AA883", Icon: HeartPulse },
  { icon: "➕", name: "อื่นๆ", color: "#6F665F", Icon: Palette },
];

const onboardingSteps = [
  {
    title: "รายได้",
    description: "ตั้งรายได้รายเดือนเพื่อให้เห็นภาพรวมเงินเหลือตั้งแต่วันแรก",
    Icon: CircleDollarSign,
  },
  {
    title: "รายจ่ายประจำ",
    description: "แยกค่าใช้จ่ายที่เกิดซ้ำ เพื่อให้การคำนวณสมจริงขึ้น",
    Icon: ReceiptText,
  },
  {
    title: "หมวดค่าใช้จ่าย",
    description: "เลือกหมวดที่ใช้จริง แล้วกลับมาจดรายจ่ายได้เร็วขึ้นทุกวัน",
    Icon: Palette,
  },
] as const;

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getDigits(value: string) {
  return value.replace(/[^0-9]/g, "");
}

function formatAmount(value: string) {
  const digits = getDigits(value);

  if (!digits) {
    return "";
  }

  return Number(digits).toLocaleString("en-US");
}

function parseAmount(value: string) {
  const digits = getDigits(value);
  return digits ? Number(digits) : 0;
}

function formatInitialIncome(value: number) {
  return value > 0 ? formatAmount(String(value)) : "";
}

function isHexColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function getSafeCategoryColor(value: string) {
  return isHexColor(value) ? value : "#64748b";
}

function formatBaht(value: number) {
  return value > 0 ? `${value.toLocaleString("th-TH")} บาท` : "ยังไม่ระบุ";
}

function getCategoryPreviewIcon(name: string): LucideIcon {
  return (
    popularCategories.find((category) => category.name === name.trim())?.Icon ??
    Palette
  );
}

function getDefaultDraft(initialMonthlyIncome: number): OnboardingDraft {
  return {
    step: 1,
    income: formatInitialIncome(initialMonthlyIncome),
    fixedExpenses: [],
    categories: [
      { id: "category-initial", icon: "🍜", name: "อาหาร", color: "#6B84D6" },
    ],
  };
}

function normalizeCategories(categories: CategoryDraft[]) {
  return categories.map((category) => ({
    ...category,
    icon: category.icon.trim() || "💸",
    color: getSafeCategoryColor(category.color),
  }));
}

function parseDraft(
  savedDraft: string,
  initialMonthlyIncome: number,
): OnboardingDraft {
  const defaultDraft = getDefaultDraft(initialMonthlyIncome);

  if (!savedDraft) {
    return defaultDraft;
  }

  try {
    const draft = JSON.parse(savedDraft) as Partial<OnboardingDraft>;

    return {
      step:
        typeof draft.step === "number" && draft.step >= 1 && draft.step <= 3
          ? draft.step
          : defaultDraft.step,
      income:
        typeof draft.income === "string"
          ? formatAmount(draft.income)
          : defaultDraft.income,
      fixedExpenses: Array.isArray(draft.fixedExpenses)
        ? draft.fixedExpenses.map((expense, index) => ({
            id: expense.id || `fixed-${index}`,
            name: typeof expense.name === "string" ? expense.name : "",
            amount:
              typeof expense.amount === "string"
                ? formatAmount(expense.amount)
                : "",
          }))
        : defaultDraft.fixedExpenses,
      categories:
        Array.isArray(draft.categories) && draft.categories.length > 0
          ? normalizeCategories(
              draft.categories.map((category, index) => ({
                id: category.id || `category-${index}`,
                icon: typeof category.icon === "string" ? category.icon : "💸",
                name: typeof category.name === "string" ? category.name : "",
                color:
                  typeof category.color === "string" ? category.color : "#64748b",
              })),
            )
          : defaultDraft.categories,
    };
  } catch (error) {
    console.error("Failed to parse onboarding draft", error);
    return defaultDraft;
  }
}

function subscribeDraft(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getDraftSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY) ?? "";
}

function getServerDraftSnapshot() {
  return "";
}

function writeDraft(draft: OnboardingDraft) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "บันทึกการตั้งค่าไม่สำเร็จ";
}

function StepBadge({
  step,
  currentStep,
  title,
}: {
  step: number;
  currentStep: number;
  title: string;
}) {
  const isActive = step === currentStep;
  const isDone = step < currentStep;

  return (
    <div
      aria-current={isActive ? "step" : undefined}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-2xl border p-1.5 pr-3 transition-colors duration-200 motion-reduce:transition-none",
        isActive && "border-[#AFBCD3] bg-white text-[#2E2E2C] shadow-sm shadow-[#5675B9]/10",
        isDone && "border-[#5D84DA]/30 bg-[#E3E8F1] text-[#5675B9]",
        !isActive && !isDone && "border-[#AFBCD3]/45 bg-white/60 text-[#6F665F]",
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold",
          isActive && "bg-[#5D84DA] text-white",
          isDone && "bg-[#5675B9] text-white",
          !isActive && !isDone && "bg-[#F3F4F4] text-[#6F665F]",
        )}
      >
        {isDone ? <Check aria-hidden="true" className="size-4" strokeWidth={2.4} /> : step}
      </span>
      <span className="hidden min-w-0 text-left sm:block">
        <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#6F665F]">
          ขั้นตอน {step}
        </span>
        <span className="block truncate text-sm font-semibold text-[#2E2E2C]">{title}</span>
      </span>
    </div>
  );
}

export function OnboardingFlow({
  initialMonthlyIncome,
}: {
  initialMonthlyIncome: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const savedDraft = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getServerDraftSnapshot,
  );
  const draft = parseDraft(savedDraft, initialMonthlyIncome);
  const { step, income, fixedExpenses, categories } = draft;
  const activeStep = onboardingSteps[step - 1] ?? onboardingSteps[0];
  const ActiveStepIcon = activeStep.Icon;
  const incomeAmount = parseAmount(income);
  const fixedExpenseTotal = fixedExpenses.reduce(
    (total, expense) => total + parseAmount(expense.amount),
    0,
  );
  const projectedBalance = incomeAmount > 0 ? Math.max(incomeAmount - fixedExpenseTotal, 0) : 0;
  const completedCategories = categories.filter(
    (category) => category.name.trim().length > 0,
  ).length;
  const progressPercent = `${Math.round((step / onboardingSteps.length) * 100)}%`;

  function updateDraft(updater: (current: OnboardingDraft) => OnboardingDraft) {
    const currentDraft = parseDraft(getDraftSnapshot(), initialMonthlyIncome);
    writeDraft(updater(currentDraft));
  }

  function updateFixedExpense(
    id: string,
    key: "name" | "amount",
    value: string,
  ) {
    updateDraft((current) => ({
      ...current,
      fixedExpenses: current.fixedExpenses.map((expense) =>
        expense.id === id
          ? {
              ...expense,
              [key]: key === "amount" ? formatAmount(value) : value,
            }
          : expense,
      ),
    }));
  }

  function updateCategory(id: string, key: keyof CategoryDraft, value: string) {
    updateDraft((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.id === id ? { ...category, [key]: value } : category,
      ),
    }));
  }

  function validateFixedExpenses() {
    for (const expense of fixedExpenses) {
      const hasName = expense.name.trim().length > 0;
      const amount = parseAmount(expense.amount);

      if ((hasName && amount <= 0) || (!hasName && amount > 0)) {
        toast.error("กรอกรายจ่ายประจำให้ครบทั้งชื่อและยอด");
        return false;
      }
    }

    return true;
  }

  function goNext() {
    if (step === 2 && !validateFixedExpenses()) {
      return;
    }

    updateDraft((current) => ({ ...current, step: Math.min(current.step + 1, 3) }));
  }

  function buildPayload() {
    if (!validateFixedExpenses()) {
      return null;
    }

    const fixedPayload = fixedExpenses
      .map((expense) => ({
        name: expense.name.trim(),
        amount: parseAmount(expense.amount),
      }))
      .filter((expense) => expense.name.length > 0);

    const categoryPayload = normalizeCategories(categories)
      .map((category) => ({
        name: category.name.trim(),
        icon: category.icon.trim() || "💸",
        color: category.color,
      }))
      .filter((category) => category.name.length > 0);

    if (categoryPayload.length < 1) {
      toast.error("สร้างอย่างน้อย 1 หมวดก่อนเริ่มใช้งาน");
      return null;
    }

    return {
      monthlyIncome: parseAmount(income),
      fixedExpenses: fixedPayload,
      categories: categoryPayload,
    };
  }

  function handleSubmit() {
    const payload = buildPayload();

    if (!payload) {
      return;
    }

    startTransition(async () => {
      try {
        await completeOnboarding(payload);
        window.localStorage.removeItem(STORAGE_KEY);
        window.dispatchEvent(new Event(STORAGE_EVENT));
        toast.success("ตั้งค่าเริ่มต้นเรียบร้อย");
        router.replace("/entry");
        router.refresh();
      } catch (error) {
        console.error("Onboarding submit failed", error);
        toast.error(getErrorMessage(error));
      }
    });
  }

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-3rem)] w-full max-w-6xl items-center gap-6 py-4 sm:py-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
      <section
        aria-labelledby="onboarding-hero-title"
        className="relative hidden overflow-hidden rounded-[2.25rem] border border-white/75 bg-[#FDFDFD]/72 p-8 shadow-2xl shadow-[#5675B9]/16 ring-1 ring-[#AFBCD3]/45 backdrop-blur-2xl lg:block"
      >
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 size-72 rounded-full bg-[#5D84DA]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-28 left-8 size-72 rounded-full bg-[#C49A7A]/16 blur-3xl"
        />

        <div className="relative space-y-8">
          <div className="inline-flex items-center gap-3 rounded-full border border-[#AFBCD3]/70 bg-white/80 px-3 py-2 text-sm font-semibold text-[#2E2E2C] shadow-sm shadow-[#5675B9]/8">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#5D84DA] text-white shadow-sm shadow-[#5675B9]/25">
              <WalletCards aria-hidden="true" className="size-5" strokeWidth={1.9} />
            </span>
            <span translate="no">Lazy Ledger setup</span>
          </div>

          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5675B9]">
              Personal finance onboarding
            </p>
            <h1
              id="onboarding-hero-title"
              className="text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.055em] text-[#2E2E2C]"
            >
              ตั้งค่าให้พร้อมจด
              <span className="block bg-[linear-gradient(180deg,#6B84D6,#5675B9)] bg-clip-text text-transparent">
                ภายในหนึ่งนาที
              </span>
            </h1>
            <p className="max-w-xl text-pretty text-lg leading-8 text-[#6F665F]">
              เริ่มจากข้อมูลที่จำเป็นจริง: รายได้ รายจ่ายประจำ และหมวดที่ใช้บ่อย เพื่อให้หน้าบันทึกเร็วและไม่รกตั้งแต่วันแรก
            </p>
          </div>

          <div className="grid gap-3">
            {[
              { label: "รายได้ต่อเดือน", value: formatBaht(incomeAmount), Icon: Banknote },
              { label: "รายจ่ายประจำ", value: formatBaht(fixedExpenseTotal), Icon: ReceiptText },
              {
                label: "เงินเหลือประมาณ",
                value: incomeAmount > 0 ? formatBaht(projectedBalance) : "รอรายได้",
                Icon: CircleDollarSign,
              },
              { label: "หมวดเริ่มต้น", value: `${completedCategories} หมวด`, Icon: ListChecks },
            ].map(({ label, value, Icon }) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-[#AFBCD3]/55 bg-white/78 p-4 shadow-sm shadow-[#5675B9]/8"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#5675B9] ring-1 ring-[#AFBCD3]/65">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </span>
                  <span className="text-sm font-medium text-[#6F665F]">{label}</span>
                </div>
                <span className="shrink-0 text-base font-semibold tabular-nums text-[#2E2E2C]">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-[1.75rem] border border-[#AFBCD3]/55 bg-[#F3F4F4]/80 p-5 text-sm leading-6 text-[#6F665F]">
            <div className="mb-4 flex items-center gap-2 font-semibold text-[#2E2E2C]">
              <CheckCircle2 aria-hidden="true" className="size-5 text-[#5D84DA]" strokeWidth={2} />
              ออกแบบให้เริ่มง่าย ไม่บังคับกรอกเกินจำเป็น
            </div>
            <div className="grid gap-3">
              <p>รายได้เว้นว่างได้ หากยังไม่อยากใส่ตอนนี้</p>
              <p>รายจ่ายประจำข้ามได้ และย้อนกลับมาแก้ก่อนจบได้เสมอ</p>
              <p>หมวดเริ่มต้นช่วยให้ Quick Entry ใช้งานได้ทันทีหลังจบขั้นตอน</p>
            </div>
          </div>
        </div>
      </section>

      <Card className="rounded-[2rem] border-[#AFBCD3]/75 bg-[#FDFDFD]/84 py-0 shadow-2xl shadow-[#5675B9]/18 ring-1 ring-white/70 backdrop-blur-2xl">
        <CardHeader className="space-y-6 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <div className="inline-flex items-center gap-3 rounded-full border border-[#AFBCD3]/70 bg-white/82 px-3 py-2 text-sm font-semibold text-[#2E2E2C] shadow-sm shadow-[#5675B9]/8">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#5D84DA] text-white">
                <WalletCards aria-hidden="true" className="size-5" strokeWidth={1.9} />
              </span>
              <span translate="no">Lazy Ledger</span>
            </div>
            <span className="rounded-full bg-[#E3E8F1] px-3 py-2 text-xs font-semibold text-[#5675B9] ring-1 ring-[#AFBCD3]/60">
              {step}/3
            </span>
          </div>

          <div aria-label="ความคืบหน้าการตั้งค่า" className="space-y-3">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {onboardingSteps.map((item, index) => (
                <StepBadge
                  key={item.title}
                  step={index + 1}
                  currentStep={step}
                  title={item.title}
                />
              ))}
            </div>
            <div
              role="progressbar"
              aria-label="ความคืบหน้าการตั้งค่า"
              aria-valuemin={1}
              aria-valuemax={onboardingSteps.length}
              aria-valuenow={step}
              className="h-2 overflow-hidden rounded-full bg-[#E3E8F1]"
            >
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#6B84D6,#5675B9)] transition-[width] duration-300 ease-out motion-reduce:transition-none"
                style={{ width: progressPercent }}
              />
            </div>
          </div>

          <div className="rounded-[1.6rem] border border-[#AFBCD3]/55 bg-[#F3F4F4]/88 p-4 shadow-inner shadow-white/80 sm:p-5">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#5D84DA] text-white shadow-sm shadow-[#5675B9]/25">
                <ActiveStepIcon aria-hidden="true" className="size-6" strokeWidth={1.85} />
              </span>
              <div className="min-w-0 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5675B9]">
                  ขั้นตอนที่ {step} จาก {onboardingSteps.length}
                </p>
                <CardTitle
                  id="onboarding-step-title"
                  className="text-balance text-2xl font-semibold tracking-[-0.035em] text-[#2E2E2C] sm:text-3xl"
                >
                  {activeStep.title}
                </CardTitle>
                <CardDescription className="text-pretty text-sm leading-6 text-[#6F665F] sm:text-base sm:leading-7">
                  {activeStep.description}
                </CardDescription>
              </div>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            ขั้นตอนที่ {step} จาก {onboardingSteps.length}: {activeStep.title}
          </p>
        </CardHeader>

        <CardContent className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">
          {step === 1 && (
            <section
              aria-labelledby="monthly-income-label"
              className="rounded-[1.6rem] border border-[#AFBCD3]/55 bg-white p-4 shadow-sm shadow-[#5675B9]/8 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#5675B9] ring-1 ring-[#AFBCD3]/65">
                  <Banknote aria-hidden="true" className="size-5" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <h2 id="monthly-income-label" className="text-base font-semibold text-[#2E2E2C]">
                    รายได้รายเดือนของคุณ
                  </h2>
                  <p id="monthly-income-help" className="mt-1 text-sm leading-6 text-[#6F665F]">
                    ใช้คำนวณเงินเหลือโดยประมาณ เว้นว่างได้ถ้ายังไม่พร้อมใส่ตอนนี้
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Label htmlFor="monthly-income" className="text-sm font-semibold text-[#2E2E2C]">
                  รายได้รายเดือน (บาท)
                </Label>
                <div className="relative">
                  <Input
                    id="monthly-income"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-describedby="monthly-income-help"
                    placeholder="เช่น 50,000"
                    className="h-14 rounded-[1.15rem] border-[#AFBCD3]/70 bg-[#FDFDFD] px-4 pr-16 text-xl font-semibold tracking-[-0.02em] text-[#2E2E2C] placeholder:text-[#AFBCD3] focus-visible:border-[#5D84DA] focus-visible:ring-[#5D84DA]/25"
                    value={income}
                    onChange={(event) =>
                      updateDraft((current) => ({
                        ...current,
                        income: formatAmount(event.target.value),
                      }))
                    }
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold uppercase tracking-[0.16em] text-[#6F665F]">
                    THB
                  </span>
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section aria-labelledby="fixed-expenses-title" className="space-y-4">
              <div className="rounded-[1.6rem] border border-[#AFBCD3]/55 bg-white p-4 shadow-sm shadow-[#5675B9]/8">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#5675B9] ring-1 ring-[#AFBCD3]/65">
                    <ReceiptText aria-hidden="true" className="size-5" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <h2 id="fixed-expenses-title" className="text-base font-semibold text-[#2E2E2C]">
                      รายจ่ายที่เจอทุกเดือน
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-[#6F665F]">
                      เช่น ค่าเช่า อินเทอร์เน็ต หรือบริการรายเดือน เพื่อกันเงินออกก่อนดูเงินเหลือ
                    </p>
                  </div>
                </div>
              </div>

              {fixedExpenses.length === 0 && (
                <div className="rounded-[1.5rem] border border-dashed border-[#AFBCD3] bg-[#F3F4F4]/70 px-4 py-5 text-center text-sm leading-6 text-[#6F665F]">
                  <ReceiptText
                    aria-hidden="true"
                    className="mx-auto mb-3 size-7 text-[#5D84DA]"
                    strokeWidth={1.8}
                  />
                  ยังไม่มีรายจ่ายประจำ ขั้นตอนนี้ข้ามได้ถ้าคุณอยากเริ่มเร็ว
                </div>
              )}

              {fixedExpenses.map((expense, index) => (
                <div
                  key={expense.id}
                  className="rounded-[1.35rem] border border-[#AFBCD3]/50 bg-white p-3 shadow-sm shadow-[#5675B9]/6"
                >
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_3rem] sm:items-end">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor={`${expense.id}-name`}
                        className="text-xs font-semibold text-[#6F665F]"
                      >
                        ชื่อรายการ {index + 1}
                      </Label>
                      <Input
                        id={`${expense.id}-name`}
                        placeholder="เช่น ค่าเช่า"
                        className="h-12 rounded-2xl border-[#AFBCD3]/70 bg-[#FDFDFD] text-[#2E2E2C] placeholder:text-[#AFBCD3] focus-visible:border-[#5D84DA] focus-visible:ring-[#5D84DA]/25"
                        value={expense.name}
                        onChange={(event) =>
                          updateFixedExpense(expense.id, "name", event.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor={`${expense.id}-amount`}
                        className="text-xs font-semibold text-[#6F665F]"
                      >
                        ยอด/เดือน
                      </Label>
                      <Input
                        id={`${expense.id}-amount`}
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="0"
                        className="h-12 rounded-2xl border-[#AFBCD3]/70 bg-[#FDFDFD] font-semibold tabular-nums text-[#2E2E2C] placeholder:text-[#AFBCD3] focus-visible:border-[#5D84DA] focus-visible:ring-[#5D84DA]/25"
                        value={expense.amount}
                        onChange={(event) =>
                          updateFixedExpense(expense.id, "amount", event.target.value)
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-12 w-full rounded-2xl text-[#6F665F] hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-200 sm:w-12"
                      aria-label={`ลบรายจ่ายประจำรายการที่ ${index + 1}`}
                      onClick={() =>
                        updateDraft((current) => ({
                          ...current,
                          fixedExpenses: current.fixedExpenses.filter(
                            (item) => item.id !== expense.id,
                          ),
                        }))
                      }
                    >
                      <Trash2 aria-hidden="true" className="size-4" strokeWidth={2} />
                    </Button>
                  </div>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                className="h-12 w-full rounded-[1.1rem] border-[#AFBCD3]/70 bg-white text-[#2E2E2C] hover:bg-[#F3F4F4] focus-visible:ring-[#5D84DA]/25"
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    fixedExpenses: [
                      ...current.fixedExpenses,
                      { id: createId("fixed"), name: "", amount: "" },
                    ],
                  }))
                }
              >
                <Plus aria-hidden="true" className="size-4" strokeWidth={2.2} />
                เพิ่มรายจ่ายประจำ
              </Button>
            </section>
          )}

          {step === 3 && (
            <section aria-labelledby="categories-title" className="space-y-4">
              <div className="rounded-[1.6rem] border border-[#AFBCD3]/55 bg-white p-4 shadow-sm shadow-[#5675B9]/8">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#5675B9] ring-1 ring-[#AFBCD3]/65">
                    <Palette aria-hidden="true" className="size-5" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <h2 id="categories-title" className="text-base font-semibold text-[#2E2E2C]">
                      หมวดที่คุณใช้จริง
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-[#6F665F]">
                      เริ่มจากหมวดพื้นฐาน แล้วปรับชื่อ สี และสัญลักษณ์ให้เข้ากับวิธีจดของคุณ
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.45rem] border border-[#AFBCD3]/50 bg-[#F3F4F4]/72 p-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto min-h-12 w-full justify-start rounded-[1.1rem] border-[#AFBCD3]/70 bg-white px-4 py-3 text-left text-[#2E2E2C] hover:bg-[#FDFDFD] focus-visible:ring-[#5D84DA]/25"
                  onClick={() =>
                    updateDraft((current) => ({
                      ...current,
                      categories: popularCategories.map((category, index) => ({
                        id: `popular-${index}`,
                        icon: category.icon,
                        name: category.name,
                        color: category.color,
                      })),
                    }))
                  }
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#5675B9]">
                    <Sparkles aria-hidden="true" className="size-4" strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">เพิ่ม 6 หมวดยอดนิยม</span>
                    <span className="mt-0.5 block text-xs leading-5 text-[#6F665F]">
                      อาหาร ช้อปปิ้ง เดินทาง บันเทิง สุขภาพ และอื่นๆ
                    </span>
                  </span>
                </Button>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-hidden="true">
                  {popularCategories.map(({ name, color, Icon }) => (
                    <span
                      key={name}
                      className="flex min-h-11 items-center justify-center rounded-2xl bg-white text-sm shadow-sm shadow-[#5675B9]/6 ring-1 ring-[#AFBCD3]/45"
                      style={{ color }}
                    >
                      <Icon className="size-5" strokeWidth={1.8} />
                    </span>
                  ))}
                </div>
              </div>

              {categories.map((category, index) => {
                const CategoryIcon = getCategoryPreviewIcon(category.name);
                const categoryColor = getSafeCategoryColor(category.color);

                return (
                  <div
                    key={category.id}
                    className="rounded-[1.35rem] border border-[#AFBCD3]/50 bg-white p-3 shadow-sm shadow-[#5675B9]/6"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="mt-5 flex size-12 shrink-0 items-center justify-center rounded-2xl border bg-white"
                        style={{
                          borderColor: `${categoryColor}40`,
                          backgroundColor: `${categoryColor}14`,
                          color: categoryColor,
                        }}
                      >
                        <CategoryIcon aria-hidden="true" className="size-5" strokeWidth={1.9} />
                      </span>

                      <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[5.25rem_minmax(0,1fr)_4.25rem]">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor={`${category.id}-icon`}
                            className="text-xs font-semibold text-[#6F665F]"
                          >
                            สัญลักษณ์
                          </Label>
                          <Input
                            id={`${category.id}-icon`}
                            className="h-12 rounded-2xl border-[#AFBCD3]/70 bg-[#FDFDFD] px-2 text-center text-lg text-[#2E2E2C] focus-visible:border-[#5D84DA] focus-visible:ring-[#5D84DA]/25"
                            maxLength={4}
                            value={category.icon}
                            onChange={(event) =>
                              updateCategory(category.id, "icon", event.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor={`${category.id}-name`}
                            className="text-xs font-semibold text-[#6F665F]"
                          >
                            ชื่อหมวด {index + 1}
                          </Label>
                          <Input
                            id={`${category.id}-name`}
                            placeholder="เช่น อาหาร"
                            className="h-12 rounded-2xl border-[#AFBCD3]/70 bg-[#FDFDFD] text-[#2E2E2C] placeholder:text-[#AFBCD3] focus-visible:border-[#5D84DA] focus-visible:ring-[#5D84DA]/25"
                            value={category.name}
                            onChange={(event) =>
                              updateCategory(category.id, "name", event.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor={`${category.id}-color`}
                            className="text-xs font-semibold text-[#6F665F]"
                          >
                            สี
                          </Label>
                          <Input
                            id={`${category.id}-color`}
                            type="color"
                            className="h-12 rounded-2xl border-[#AFBCD3]/70 bg-[#FDFDFD] p-1.5 focus-visible:border-[#5D84DA] focus-visible:ring-[#5D84DA]/25"
                            value={categoryColor}
                            onChange={(event) =>
                              updateCategory(category.id, "color", event.target.value)
                            }
                          />
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="mt-5 size-12 shrink-0 rounded-2xl text-[#6F665F] hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-200"
                        aria-label={`ลบหมวดที่ ${index + 1}`}
                        onClick={() =>
                          updateDraft((current) => ({
                            ...current,
                            categories: current.categories.filter(
                              (item) => item.id !== category.id,
                            ),
                          }))
                        }
                      >
                        <Trash2 aria-hidden="true" className="size-4" strokeWidth={2} />
                      </Button>
                    </div>
                  </div>
                );
              })}

              <Button
                type="button"
                variant="outline"
                className="h-12 w-full rounded-[1.1rem] border-[#AFBCD3]/70 bg-white text-[#2E2E2C] hover:bg-[#F3F4F4] focus-visible:ring-[#5D84DA]/25"
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    categories: [
                      ...current.categories,
                      {
                        id: createId("category"),
                        icon: "💸",
                        name: "",
                        color: "#64748b",
                      },
                    ],
                  }))
                }
              >
                <Plus aria-hidden="true" className="size-4" strokeWidth={2.2} />
                เพิ่มหมวดเอง
              </Button>
            </section>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1 rounded-[1rem] border-[#AFBCD3]/70 bg-white text-[#2E2E2C] hover:bg-[#F3F4F4] focus-visible:ring-[#5D84DA]/25"
                disabled={isPending}
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    step: Math.max(current.step - 1, 1),
                  }))
                }
              >
                <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
                ย้อนกลับ
              </Button>
            )}
            {step < 3 ? (
              <Button
                type="button"
                className="h-12 flex-1 rounded-[1rem] bg-[#5675B9] px-5 text-base font-semibold text-white shadow-lg shadow-[#5675B9]/20 hover:bg-[#4F6CAA] focus-visible:ring-[#5D84DA]/35"
                onClick={goNext}
              >
                ถัดไป
                <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.2} />
              </Button>
            ) : (
              <Button
                type="button"
                className="h-12 flex-1 rounded-[1rem] bg-[#5675B9] px-5 text-base font-semibold text-white shadow-lg shadow-[#5675B9]/20 hover:bg-[#4F6CAA] focus-visible:ring-[#5D84DA]/35"
                disabled={isPending}
                onClick={handleSubmit}
              >
                {isPending && (
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                  />
                )}
                {isPending ? "กำลังบันทึก..." : "เสร็จสิ้น"}
                {!isPending && <Check aria-hidden="true" className="size-4" strokeWidth={2.2} />}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
