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
  { name: "อาหาร", amount: 3240, progress: 72, Icon: Utensils, tone: "bg-amber-300" },
  { name: "เดินทาง", amount: 1280, progress: 44, Icon: Car, tone: "bg-sky-300" },
  {
    name: "ช้อปปิ้ง",
    amount: 2120,
    progress: 58,
    Icon: ShoppingBag,
    tone: "bg-fuchsia-300",
  },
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
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-slate-950/20 ring-1 ring-white/20 transition-transform duration-150 focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-emerald-300/70 motion-reduce:transition-none"
      >
        ข้ามไปเข้าสู่ระบบ
      </a>
      <main
        id="login-content"
        lang="th"
        tabIndex={-1}
        className="relative isolate min-h-dvh overflow-x-hidden bg-slate-950 text-slate-50 outline-none"
        style={{
          paddingTop: "max(2rem, env(safe-area-inset-top))",
          paddingRight: "max(1rem, env(safe-area-inset-right))",
          paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
          paddingLeft: "max(1rem, env(safe-area-inset-left))",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[-12rem] -z-10 h-[32rem] w-[44rem] -translate-x-1/2 rounded-full bg-blue-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-10rem] right-[-6rem] -z-10 h-[34rem] w-[34rem] rounded-full bg-emerald-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute left-[-12rem] top-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-cyan-400/10 blur-3xl"
        />

        <div className="mx-auto grid min-h-[calc(100dvh-4rem)] w-full max-w-6xl items-center gap-8 py-2 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-8">
          <section aria-labelledby="login-title" className="min-w-0 space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm font-medium text-white shadow-lg shadow-slate-950/20 backdrop-blur-xl">
              <span className="flex size-9 items-center justify-center rounded-full bg-emerald-400 text-slate-950">
                <WalletCards aria-hidden="true" className="size-5" strokeWidth={1.9} />
              </span>
              <span translate="no">Lazy Ledger</span>
              <span className="hidden rounded-full bg-white/10 px-2 py-1 text-xs text-emerald-100 sm:inline">
                Personal money clarity
              </span>
            </div>

            <div className="max-w-2xl space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
                Lazy money tracking
              </p>
              <h1
                id="login-title"
                className="text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl"
              >
                บันทึกการเงินแบบไม่ต้องเป๊ะทุกบาท
              </h1>
              <p className="max-w-xl text-pretty text-lg leading-8 text-slate-300 sm:text-xl">
                สำหรับคนที่อยากรู้ว่าเงินหายไปไหน โดยไม่ต้องทำบัญชีละเอียดเกินชีวิตจริง
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:max-w-2xl">
              {productHighlights.map(({ title, description, Icon }) => (
                <div
                  key={title}
                  className="rounded-3xl border border-white/10 bg-white/[0.07] p-4 shadow-xl shadow-slate-950/20 backdrop-blur-xl"
                >
                  <Icon aria-hidden="true" className="size-5 text-emerald-300" strokeWidth={1.8} />
                  <h2 className="mt-3 text-sm font-semibold leading-6 text-white">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-slate-300">
              {setupSteps.map((step) => (
                <span
                  key={step}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-slate-900/80 px-4"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-emerald-300"
                    strokeWidth={2}
                  />
                  {step}
                </span>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="login-card-title"
            className="mx-auto w-full max-w-md rounded-[2.25rem] border border-white/10 bg-white/10 p-3 shadow-2xl shadow-slate-950/40 backdrop-blur-2xl sm:p-4"
          >
            <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/90 p-5 shadow-inner shadow-white/5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-emerald-300">เริ่มต้นฟรี</p>
                  <h2
                    id="login-card-title"
                    className="mt-2 text-balance text-2xl font-semibold tracking-[-0.025em] text-white"
                  >
                    เข้าสู่สมุดเงินของคุณ
                  </h2>
                </div>
                <span className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/20">
                  <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  Google OAuth
                </span>
              </div>

              <p className="mt-3 text-pretty text-sm leading-6 text-slate-300">
                ใช้ <span translate="no">Google</span> เพื่อบันทึกการตั้งค่า ซิงค์ข้อมูล และกลับมาจดรายจ่ายได้เร็วขึ้น
              </p>

              {errorMessage && (
                <p
                  aria-live="polite"
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-100"
                >
                  {errorMessage}
                </p>
              )}

              <div className="mt-6 space-y-3">
                <GoogleLoginButton />
                <p className="text-center text-xs leading-5 text-slate-400">
                  <span translate="no">Lazy Ledger</span> ใช้บัญชีของคุณสำหรับการเข้าสู่ระบบเท่านั้น
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                  <PiggyBank aria-hidden="true" className="size-5 text-emerald-300" strokeWidth={1.8} />
                  <p className="mt-3 font-medium text-white">ไม่ต้องผูกบัตร</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">เริ่มจากรายได้และหมวดที่ใช้จริง</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                  <ShieldCheck aria-hidden="true" className="size-5 text-sky-300" strokeWidth={1.8} />
                  <p className="mt-3 font-medium text-white">ไม่มีรหัสผ่านใหม่</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">ลดขั้นตอนด้วยบัญชี Google</p>
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="mt-3 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white p-5 text-slate-950 shadow-2xl shadow-slate-950/25"
            >
              <div className="flex items-center justify-between gap-4 text-sm text-slate-500">
                <span>ภาพรวมเดือนนี้</span>
                <span className="tabular-nums">{todayLabel}</span>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">เงินที่น่าจะเหลือ</p>
                  <p className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-slate-950 tabular-nums">
                    {currencyFormatter.format(18420)}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800">
                  พอเห็นภาพ
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {categoryPreviewItems.map(({ name, amount, progress, Icon, tone }) => (
                  <div key={name} className="rounded-2xl bg-slate-100 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm shadow-slate-950/5">
                          <Icon aria-hidden="true" className="size-5 text-slate-700" strokeWidth={1.8} />
                        </span>
                        <span className="truncate text-sm font-medium text-slate-700">{name}</span>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-slate-950">
                        {currencyFormatter.format(amount)}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${tone}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
                <WalletCards aria-hidden="true" className="size-4 text-emerald-300" strokeWidth={1.8} />
                เข้าใจสถานะเงินโดยไม่ต้องเปิดสเปรดชีต
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
