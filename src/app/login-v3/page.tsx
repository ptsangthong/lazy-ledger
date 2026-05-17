import { redirect } from "next/navigation";
import {
  BarChart3,
  Car,
  CheckCircle2,
  Clock3,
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
  missing_code: "เข้าสู่ระบบไม่สำเร็จ กรุณาเริ่มใหม่ด้วย Google",
  auth_failed: "เข้าสู่ระบบไม่สำเร็จ กรุณาลอง Google อีกครั้ง",
  profile_failed: "โหลดโปรไฟล์ไม่สำเร็จ กรุณารีเฟรชหรือลองอีกครั้ง",
};

const productHighlights = [
  {
    title: "จำได้เท่าไรก็จดเท่านั้น",
    description: "เหมาะกับชีวิตจริงที่ไม่ได้เก็บบิลครบทุกใบ",
    Icon: ReceiptText,
  },
  {
    title: "เห็นเงินเหลือแบบไม่ต้องคำนวณเอง",
    description: "ตั้งรายได้และรายจ่ายประจำเพื่อดูภาพรวมทันที",
    Icon: BarChart3,
  },
  {
    title: "เริ่มใช้งานเร็ว ไม่ต้องเรียนระบบ",
    description: "ออกแบบให้กลับมาจดซ้ำได้ทุกวันในไม่กี่วินาที",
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

export default async function LoginV3Page({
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
        href="#login-v3-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-[#5675B9] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#5675B9]/20 transition-transform duration-150 focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-[#5D84DA]/40 motion-reduce:transition-none"
      >
        ข้ามไปเข้าสู่ระบบ
      </a>
      <main
        id="login-v3-content"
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
          <div className="absolute -bottom-[20%] left-[-20%] h-[50%] w-[140%] rotate-2 rounded-[60%_40%_45%_55%/50%_60%_40%_50%] bg-gradient-to-b from-[#5D84DA]/10 to-[#5D84DA]/5" />
        </div>

        <div className="mx-auto min-h-[calc(100dvh-3rem)] w-full max-w-7xl">
          <div className="grid items-center gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-14 xl:py-16">
            <section aria-labelledby="login-v3-title" className="relative min-w-0 space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-[#AFBCD3]/70 bg-[#FDFDFD]/78 px-3 py-2 text-sm font-semibold text-[#2E2E2C] shadow-sm shadow-[#5675B9]/8 backdrop-blur-xl">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#5D84DA] text-white shadow-sm shadow-[#5675B9]/25">
                  <WalletCards aria-hidden="true" className="size-5" strokeWidth={1.9} />
                </span>
                <span translate="no">Lazy Ledger</span>
              </div>

              <div className="max-w-3xl space-y-5">
                <h1
                  id="login-v3-title"
                  className="text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.055em] text-[#2E2E2C] sm:text-6xl lg:text-7xl xl:text-8xl"
                >
                  บันทึกการเงินแบบ
                  <span className="block bg-[linear-gradient(180deg,#6B84D6,#5675B9)] bg-clip-text text-transparent">
                    ไม่ต้องเป๊ะทุกบาท
                  </span>
                </h1>
                <p className="max-w-2xl text-pretty text-lg leading-8 text-[#807670] sm:text-xl">
                  สำหรับคนที่อยากรู้ว่าเงินหายไปไหน โดยไม่ต้องทำบัญชีละเอียดเกินชีวิตจริง
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-[#807670]">
                {setupSteps.map((step) => (
                  <span
                    key={step}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#AFBCD3]/75 bg-[#FDFDFD]/82 px-3.5 shadow-sm shadow-[#5675B9]/8"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-4 text-[#5D84DA]"
                      strokeWidth={2}
                    />
                    {step}
                  </span>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:max-w-3xl">
                {productHighlights.map(({ title, description, Icon }) => (
                  <div
                    key={title}
                    className="rounded-[1.6rem] border border-white/75 bg-[#FDFDFD]/78 p-5 shadow-lg shadow-[#5675B9]/8 ring-1 ring-[#AFBCD3]/35 backdrop-blur-xl"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-[#E3E8F1] text-[#5D84DA] ring-1 ring-[#AFBCD3]/60">
                      <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                    </span>
                    <h2 className="mt-5 text-base font-semibold leading-6 text-[#2E2E2C]">
                      {title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[#807670]">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section
              aria-labelledby="login-v3-card-title"
              className="mx-auto w-full max-w-md rounded-[2rem] border border-[#AFBCD3]/70 bg-[#FDFDFD]/70 p-3 shadow-2xl shadow-[#5675B9]/18 ring-1 ring-white/70 backdrop-blur-2xl sm:p-4"
            >
              <div className="rounded-[1.65rem] border border-white/80 bg-[#FDFDFD] p-5 shadow-inner shadow-white sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#5D84DA]">เริ่มต้นฟรี</p>
                    <h2
                      id="login-v3-card-title"
                      className="mt-2 text-balance text-2xl font-semibold tracking-[-0.025em] text-[#2E2E2C]"
                    >
                      เข้าสู่สมุดเงินของคุณ
                    </h2>
                  </div>
                  <span className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#E3E8F1] px-3 text-xs font-semibold text-[#5675B9] ring-1 ring-[#AFBCD3]/80">
                    <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={2} />
                    Google OAuth
                  </span>
                </div>

                <p className="mt-3 text-pretty text-sm leading-6 text-[#807670]">
                  ใช้ <span translate="no">Google</span> เพื่อบันทึกการตั้งค่า ซิงค์ข้อมูล และกลับมาจดรายจ่ายได้เร็วขึ้น
                </p>

                {errorMessage && (
                  <p
                    aria-live="polite"
                    role="alert"
                    className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="mt-6">
                  <GoogleLoginButton className="h-14 rounded-[1.25rem] border-[#AFBCD3]/75 text-[#2E2E2C] shadow-[0_16px_42px_rgba(86,117,185,0.12)] ring-[#AFBCD3]/35 hover:bg-[#F3F4F4] focus-visible:ring-[#5D84DA]/35" />
                </div>
                <p className="mt-3 text-center text-xs leading-5 text-[#807670]">
                  <span translate="no">Lazy Ledger</span> ใช้บัญชีของคุณสำหรับการเข้าสู่ระบบเท่านั้น
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl border border-[#AFBCD3]/55 bg-[#F3F4F4] p-4">
                    <ShieldCheck aria-hidden="true" className="size-5 text-[#5D84DA]" strokeWidth={1.8} />
                    <p className="mt-4 font-medium text-[#2E2E2C]">ไม่ต้องผูกบัตร</p>
                    <p className="mt-1 text-xs leading-5 text-[#807670]">เริ่มจากรายได้และหมวดที่ใช้จริง</p>
                  </div>
                  <div className="rounded-2xl border border-[#AFBCD3]/55 bg-[#F3F4F4] p-4">
                    <PiggyBank aria-hidden="true" className="size-5 text-[#5675B9]" strokeWidth={1.8} />
                    <p className="mt-4 font-medium text-[#2E2E2C]">ไม่มีรหัสผ่านใหม่</p>
                    <p className="mt-1 text-xs leading-5 text-[#807670]">ลดขั้นตอนด้วยบัญชี Google</p>
                  </div>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="mt-3 overflow-hidden rounded-[1.65rem] border border-white/80 bg-[#FDFDFD] p-5 text-[#2E2E2C] shadow-sm shadow-[#5675B9]/10"
              >
                <div className="flex items-center justify-between gap-4 text-sm text-[#807670]">
                  <span>ภาพรวมเดือนนี้</span>
                  <span className="tabular-nums">{todayLabel}</span>
                </div>
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-[#807670]">เงินที่น่าจะเหลือ</p>
                    <p className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#2E2E2C] tabular-nums">
                      {currencyFormatter.format(18420)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#E3E8F1] px-3 py-2 text-sm font-semibold text-[#5675B9] ring-1 ring-[#AFBCD3]/75">
                    พอเห็นภาพ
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
                          <span className="truncate text-sm font-medium text-[#807670]">{name}</span>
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
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#5D84DA] px-4 py-3 text-sm font-medium text-white shadow-sm shadow-[#5675B9]/25">
                  <WalletCards aria-hidden="true" className="size-4 text-white" strokeWidth={1.8} />
                  เข้าใจสถานะเงินโดยไม่ต้องเปิดสเปรดชีต
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
