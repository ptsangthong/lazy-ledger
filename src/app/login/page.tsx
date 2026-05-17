import { redirect } from "next/navigation";
import {
  BarChart3,
  Banknote,
  CalendarClock,
  Car,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  LockKeyhole,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Utensils,
  WalletCards,
} from "lucide-react";
import { GoogleLoginButton } from "@/components/auth/google-login-button";
import { getCurrentProfile, getPostAuthPath } from "@/lib/db/profiles";

const loginErrors: Record<string, string> = {
  missing_code: "เข้าสู่ระบบไม่สำเร็จ ลองกด Google อีกครั้ง",
  auth_failed: "Google ยังเข้าสู่ระบบไม่ได้ ลองอีกครั้ง",
  profile_failed: "โหลดบัญชีไม่สำเร็จ รีเฟรชหน้าแล้วลองใหม่",
};

const productHighlights = [
  {
    title: "จดเท่าที่จำได้",
    description: "เหมาะกับชีวิตจริงที่ไม่ได้เก็บบิลครบทุกใบ",
    Icon: ReceiptText,
  },
  {
    title: "เห็นเงินเหลือทันที",
    description: "ตั้งรายได้กับรายจ่ายประจำ แล้วดูภาพรวมได้ทันที",
    Icon: BarChart3,
  },
  {
    title: "จดซ้ำได้เร็ว",
    description: "กลับมาบันทึกรายจ่ายประจำวันได้ในไม่กี่วินาที",
    Icon: Clock3,
  },
] as const;

const setupSteps = ["รายได้", "รายจ่ายประจำ", "หมวดที่ใช้จริง"] as const;

const categoryPreviewItems = [
  { name: "อาหาร", amount: 3240, progress: 72, Icon: Utensils, tone: "#6B84D6" },
  { name: "เดินทาง", amount: 1280, progress: 44, Icon: Car, tone: "#7FA7A1" },
  {
    name: "ช้อปปิ้ง",
    amount: 2120,
    progress: 58,
    Icon: ShoppingBag,
    tone: "#C49A7A",
  },
] as const;

const trustSignals = [
  { title: "ไม่ต้องผูกบัตร", description: "เริ่มจากรายได้และหมวดที่อยากจด", Icon: ShieldCheck },
  { title: "ไม่ต้องจำรหัสใหม่", description: "ใช้ Google เพื่อเข้าสู่ระบบอย่างปลอดภัย", Icon: LockKeyhole },
] as const;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { user, profile } = await getCurrentProfile();

  if (user && profile) {
    redirect(getPostAuthPath(profile));
  }

  const params = await searchParams;
  const errorKey = Array.isArray(params.error) ? params.error[0] : params.error;
  const errorMessage = errorKey ? loginErrors[errorKey] : null;
  const currencyFormatter = new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const todayLabel = new Intl.DateTimeFormat("th-TH", {
    day: "numeric",
    month: "short",
  }).format(new Date());

  return (
    <>
      <a
        href="#login-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-[#405B98] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#405B98]/20 transition-transform duration-150 focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-[#5D84DA]/40 motion-reduce:transition-none"
      >
        ข้ามไปเข้าสู่ระบบ
      </a>
      <main
        id="login-content"
        lang="th"
        tabIndex={-1}
        className="relative isolate min-h-dvh overflow-hidden bg-[#EEF2FA] text-[#2E2E2C] outline-none"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingRight: "max(1rem, env(safe-area-inset-right))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
          paddingLeft: "max(1rem, env(safe-area-inset-left))",
        }}
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-[#EEF2FA]">
          <div className="absolute -top-[22%] right-[-18%] h-[54%] w-[78%] rounded-full bg-[#5D84DA]/14 blur-3xl" />
          <div className="absolute -bottom-[24%] left-[-22%] h-[60%] w-[90%] rounded-full bg-[#C49A7A]/18 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/45 to-transparent" />
        </div>

        <div className="mx-auto grid min-h-[calc(100dvh-3rem)] w-full max-w-7xl items-center gap-6 py-4 sm:py-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 lg:py-12 xl:py-16">
          <section aria-labelledby="login-title" className="min-w-0 space-y-6 lg:space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-[#AFBCD3]/70 bg-[#FDFDFD]/82 px-3 py-2 text-sm font-semibold text-[#2E2E2C] shadow-sm shadow-[#5675B9]/8 backdrop-blur-xl">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#405B98] text-white shadow-sm shadow-[#405B98]/25">
                <WalletCards aria-hidden="true" className="size-5" strokeWidth={1.9} />
              </span>
              <span translate="no">Lazy Ledger</span>
              <span className="hidden rounded-full bg-[#E3E8F1] px-2.5 py-1 text-xs text-[#405B98] ring-1 ring-[#AFBCD3]/65 sm:inline">
                เห็นเงินชัดขึ้น
              </span>
            </div>

            <div className="max-w-3xl space-y-4 sm:space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#405B98]">
                จดง่าย เห็นภาพไว
              </p>
              <h1
                id="login-title"
                className="text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#2E2E2C] sm:text-5xl lg:text-6xl xl:text-7xl"
              >
                รู้ว่าเงินหายไปไหน
                <span className="block bg-[linear-gradient(180deg,#6B84D6,#405B98)] bg-clip-text text-transparent">
                  โดยไม่ต้องทำบัญชีละเอียด
                </span>
              </h1>
              <p className="max-w-2xl text-pretty text-base leading-7 text-[#6F665F] sm:text-xl sm:leading-8">
                จดเท่าที่จำได้ แล้วดูเงินเหลือคร่าวๆ ได้เร็วขึ้น เหมาะกับวันที่ไม่ได้เก็บบิลครบทุกใบ
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 text-sm text-[#6F665F] sm:gap-3">
              {setupSteps.map((step) => (
                <span
                  key={step}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#AFBCD3]/75 bg-[#FDFDFD]/82 px-3.5 shadow-sm shadow-[#5675B9]/8"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-[#405B98]"
                    strokeWidth={2}
                  />
                  {step}
                </span>
              ))}
            </div>

            <div className="hidden gap-4 lg:grid lg:max-w-3xl lg:grid-cols-3">
              {productHighlights.map(({ title, description, Icon }) => (
                <div
                  key={title}
                  className="rounded-[1.6rem] border border-white/75 bg-[#FDFDFD]/78 p-5 shadow-lg shadow-[#5675B9]/8 ring-1 ring-[#AFBCD3]/35 backdrop-blur-xl"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#405B98] ring-1 ring-[#AFBCD3]/60">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </span>
                  <h2 className="mt-5 text-base font-semibold leading-6 text-[#2E2E2C]">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#6F665F]">{description}</p>
                </div>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="login-card-title"
            className="mx-auto w-full max-w-md rounded-[2rem] border border-[#AFBCD3]/70 bg-[#FDFDFD]/72 p-3 shadow-2xl shadow-[#5675B9]/18 ring-1 ring-white/70 backdrop-blur-2xl sm:p-4"
          >
            <div className="rounded-[1.65rem] border border-white/80 bg-[#FDFDFD] p-5 shadow-inner shadow-white sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#405B98]">เริ่มต้นฟรี</p>
                  <h2
                    id="login-card-title"
                    className="mt-2 text-balance text-2xl font-semibold tracking-[-0.025em] text-[#2E2E2C]"
                  >
                    เข้าสู่สมุดเงินของคุณ
                  </h2>
                </div>
                <span className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#E3E8F1] px-3 text-xs font-semibold text-[#405B98] ring-1 ring-[#AFBCD3]/80">
                  <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  ใช้ Google
                </span>
              </div>

              <p className="mt-3 text-pretty text-sm leading-6 text-[#6F665F]">
                เข้าสู่ระบบด้วย <span translate="no">Google</span> เพื่อซิงค์ข้อมูลและกลับมาจดต่อได้เร็วขึ้น
              </p>

              {errorMessage && (
                <div
                  aria-live="polite"
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  <p className="font-semibold">{errorMessage}</p>
                  <p className="mt-1">ลองกด Google อีกครั้ง ถ้ายังไม่ได้ ให้รีเฟรชหน้าแล้วลองใหม่</p>
                </div>
              )}

              <div className="mt-6 space-y-3">
                <GoogleLoginButton className="h-14 rounded-[1.25rem] border-[#AFBCD3]/75 text-[#2E2E2C] shadow-[0_16px_42px_rgba(86,117,185,0.12)] ring-[#AFBCD3]/35 hover:bg-[#F3F4F4] focus-visible:ring-[#5D84DA]/35" />
                <p className="text-center text-xs leading-5 text-[#6F665F]">
                  <span translate="no">Lazy Ledger</span> ใช้บัญชี Google เพื่อเข้าสู่ระบบเท่านั้น
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                {trustSignals.map(({ title, description, Icon }) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-[#AFBCD3]/55 bg-[#F3F4F4] p-4"
                  >
                    <Icon aria-hidden="true" className="size-5 text-[#405B98]" strokeWidth={1.8} />
                    <p className="mt-4 font-medium text-[#2E2E2C]">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-[#6F665F]">{description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div
              aria-hidden="true"
              className="mt-3 overflow-hidden rounded-[1.65rem] border border-white/80 bg-[#FDFDFD] p-5 text-[#2E2E2C] shadow-sm shadow-[#5675B9]/10"
            >
              <div className="flex items-center justify-between gap-4 text-sm text-[#6F665F]">
                <span className="inline-flex items-center gap-2">
                  <CalendarClock className="size-4" strokeWidth={1.8} />
                  ภาพรวมเดือนนี้
                </span>
                <span className="tabular-nums">{todayLabel}</span>
              </div>
              <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-4">
                <div>
                  <p className="text-sm text-[#6F665F]">เงินเหลือโดยประมาณ</p>
                  <p className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#2E2E2C] tabular-nums">
                    {currencyFormatter.format(18420)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#E3E8F1] px-3 py-2 text-sm font-semibold text-[#405B98] ring-1 ring-[#AFBCD3]/75">
                  ประมาณการ
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {categoryPreviewItems.map(({ name, amount, progress, Icon, tone }) => (
                  <div key={name} className="rounded-2xl bg-[#F3F4F4] p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FDFDFD] shadow-sm shadow-[#5675B9]/10">
                          <Icon
                            aria-hidden="true"
                            className="size-5"
                            strokeWidth={1.8}
                            style={{ color: tone }}
                          />
                        </span>
                        <span className="truncate text-sm font-medium text-[#6F665F]">{name}</span>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[#2E2E2C]">
                        {currencyFormatter.format(amount)}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E3E8F1]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${progress}%`, backgroundColor: tone }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-[#6F665F]">
                {[
                  { label: "รายได้", value: "50,000", Icon: Banknote },
                  { label: "คงเหลือ", value: "18,400", Icon: CircleDollarSign },
                  { label: "วันนี้", value: "4 รายการ", Icon: PiggyBank },
                ].map(({ label, value, Icon }) => (
                  <div key={label} className="rounded-2xl bg-[#EEF2FA] p-3 ring-1 ring-[#AFBCD3]/45">
                    <Icon className="mx-auto size-4 text-[#405B98]" strokeWidth={1.8} />
                    <p className="mt-2 font-semibold text-[#2E2E2C]">{value}</p>
                    <p className="mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section aria-label="จุดเด่นของ Lazy Ledger" className="grid gap-3 lg:hidden">
            {productHighlights.map(({ title, description, Icon }) => (
              <div
                key={title}
                className="rounded-[1.35rem] border border-white/75 bg-[#FDFDFD]/82 p-4 shadow-sm shadow-[#5675B9]/8 ring-1 ring-[#AFBCD3]/35"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E3E8F1] text-[#405B98] ring-1 ring-[#AFBCD3]/60">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold leading-6 text-[#2E2E2C]">{title}</h2>
                    <p className="mt-1 text-sm leading-6 text-[#6F665F]">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}
