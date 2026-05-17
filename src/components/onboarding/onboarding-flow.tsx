"use client";

import { useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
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
  { icon: "🍜", name: "อาหาร", color: "#f97316" },
  { icon: "🛒", name: "ช้อปปิ้ง", color: "#ec4899" },
  { icon: "🚗", name: "เดินทาง", color: "#3b82f6" },
  { icon: "🎬", name: "บันเทิง", color: "#8b5cf6" },
  { icon: "💊", name: "สุขภาพ", color: "#10b981" },
  { icon: "➕", name: "อื่นๆ", color: "#64748b" },
];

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

function getDefaultDraft(initialMonthlyIncome: number): OnboardingDraft {
  return {
    step: 1,
    income: formatInitialIncome(initialMonthlyIncome),
    fixedExpenses: [],
    categories: [
      { id: "category-initial", icon: "🍜", name: "อาหาร", color: "#f97316" },
    ],
  };
}

function normalizeCategories(categories: CategoryDraft[]) {
  return categories.map((category) => ({
    ...category,
    icon: category.icon.trim() || "💸",
    color: isHexColor(category.color) ? category.color : "#64748b",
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

function StepBadge({ step, currentStep }: { step: number; currentStep: number }) {
  const isActive = step === currentStep;
  const isDone = step < currentStep;

  return (
    <div
      className={cn(
        "flex size-8 items-center justify-center rounded-full border text-sm font-semibold",
        isActive && "border-neutral-950 bg-neutral-950 text-white",
        isDone && "border-emerald-500 bg-emerald-500 text-white",
        !isActive && !isDone && "border-neutral-300 bg-white text-neutral-500",
      )}
    >
      {step}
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
    <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-md flex-col justify-center">
      <Card className="border-neutral-200 bg-white/95 shadow-xl shadow-neutral-950/10">
        <CardHeader>
          <div className="mb-2 flex items-center justify-between">
            {[1, 2, 3].map((item) => (
              <StepBadge key={item} step={item} currentStep={step} />
            ))}
          </div>
          <CardTitle className="text-2xl">
            {step === 1 && "รายได้"}
            {step === 2 && "รายจ่ายประจำ"}
            {step === 3 && "หมวดค่าใช้จ่าย"}
          </CardTitle>
          <CardDescription>
            {step === 1 && "ตั้งรายได้รายเดือนเพื่อดูภาพรวมตอนสิ้นเดือน"}
            {step === 2 && "เช่น ค่าเช่า, อินเทอร์เน็ต, Netflix"}
            {step === 3 &&
              "เช่น อาหาร, ช้อปปิ้ง, เดินทาง — จะเพิ่มทีหลังก็ได้"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === 1 && (
            <div className="space-y-2">
              <Label htmlFor="monthly-income">รายได้รายเดือน (บาท)</Label>
              <Input
                id="monthly-income"
                inputMode="numeric"
                autoComplete="off"
                placeholder="เช่น 50,000"
                className="h-12 text-xl font-semibold"
                value={income}
                onChange={(event) =>
                  updateDraft((current) => ({
                    ...current,
                    income: formatAmount(event.target.value),
                  }))
                }
              />
              <p className="text-sm text-muted-foreground">
                เว้นว่างได้ถ้ายังไม่อยากใส่ตอนนี้
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              {fixedExpenses.length === 0 && (
                <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-3 py-4 text-center text-sm text-muted-foreground">
                  ยังไม่มีรายจ่ายประจำ ข้ามขั้นตอนนี้ได้
                </p>
              )}

              {fixedExpenses.map((expense) => (
                <div key={expense.id} className="grid grid-cols-[1fr_7rem_2rem] gap-2">
                  <Input
                    aria-label="ชื่อรายจ่ายประจำ"
                    placeholder="ชื่อ"
                    value={expense.name}
                    onChange={(event) =>
                      updateFixedExpense(expense.id, "name", event.target.value)
                    }
                  />
                  <Input
                    aria-label="ยอดรายจ่ายประจำ"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="ยอด"
                    value={expense.amount}
                    onChange={(event) =>
                      updateFixedExpense(expense.id, "amount", event.target.value)
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="ลบรายจ่ายประจำ"
                    onClick={() =>
                      updateDraft((current) => ({
                        ...current,
                        fixedExpenses: current.fixedExpenses.filter(
                          (item) => item.id !== expense.id,
                        ),
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                className="w-full"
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
                + เพิ่มรายการ
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    categories: popularCategories.map((category, index) => ({
                      id: `popular-${index}`,
                      ...category,
                    })),
                  }))
                }
              >
                เพิ่ม 6 หมวดยอดนิยม
              </Button>

              {categories.map((category) => (
                <div
                  key={category.id}
                  className="grid grid-cols-[3rem_1fr_3rem_2rem] gap-2"
                >
                  <Input
                    aria-label="อีโมจิหมวด"
                    className="px-1 text-center text-lg"
                    maxLength={4}
                    value={category.icon}
                    onChange={(event) =>
                      updateCategory(category.id, "icon", event.target.value)
                    }
                  />
                  <Input
                    aria-label="ชื่อหมวด"
                    placeholder="ชื่อหมวด"
                    value={category.name}
                    onChange={(event) =>
                      updateCategory(category.id, "name", event.target.value)
                    }
                  />
                  <Input
                    aria-label="สีหมวด"
                    type="color"
                    className="p-1"
                    value={isHexColor(category.color) ? category.color : "#64748b"}
                    onChange={(event) =>
                      updateCategory(category.id, "color", event.target.value)
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="ลบหมวด"
                    onClick={() =>
                      updateDraft((current) => ({
                        ...current,
                        categories: current.categories.filter(
                          (item) => item.id !== category.id,
                        ),
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                className="w-full"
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
                + เพิ่มหมวด
              </Button>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                disabled={isPending}
                onClick={() =>
                  updateDraft((current) => ({
                    ...current,
                    step: Math.max(current.step - 1, 1),
                  }))
                }
              >
                ย้อนกลับ
              </Button>
            )}
            {step < 3 ? (
              <Button type="button" className="flex-1" onClick={goNext}>
                ถัดไป
              </Button>
            ) : (
              <Button
                type="button"
                className="flex-1"
                disabled={isPending}
                onClick={handleSubmit}
              >
                {isPending ? "กำลังบันทึก..." : "เสร็จสิ้น"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
