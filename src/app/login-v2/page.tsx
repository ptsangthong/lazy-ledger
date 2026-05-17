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

export default async function LoginV2Page({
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
        href="#login-v2-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-neutral-950/20 transition-transform duration-150 focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-emerald-400/50 motion-reduce:transition-none"
      >
        ข้ามไปเข้าสู่ระบบ
      </a>
      <main
        id="login-v2-content"
        lang="th"
        tabIndex={-1}
        className="relative isolate min-h-dvh overflow-hidden bg-white text-neutral-950 outline-none"
        style={{
          paddingTop: "max(2rem, env(safe-area-inset-top))",
          paddingRight: "max(1rem, env(safe-area-inset-right))",
          paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
          paddingLeft: "max(1rem, env(safe-area-inset-left))",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(circle_at_20%_10%,rgba(16,185,129,0.14),transparent_28rem),radial-gradient(circle_at_85%_5%,rgba(251,191,36,0.16),transparent_24rem)]"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-11rem] right-[-9rem] -z-10 size-[28rem] rounded-full bg-emerald-100/60 blur-3xl"
        />

        <div className="mx-auto grid min-h-[calc(100dvh-4rem)] w-full max-w-6xl items-center gap-8 py-2 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-8">
          <section aria-labelledby="login-v2-title" className="min-w-0 space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-neutral-950/10 bg-white px-3 py-2 text-sm font-semibold text-neutral-800 shadow-sm shadow-neutral-950/5 backdrop-blur-xl">
              <span className="flex size-9 items-center justify-center rounded-full bg-neutral-950 text-emerald-200">
                <WalletCards aria-hidden="true" className="size-5" strokeWidth={1.9} />
              </span>
              <span translate="no">Lazy Ledger</span>
              <span className="hidden rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-900 sm:inline">
                Personal money clarity
              </span>
            </div>

            <div className="max-w-2xl space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-700">
                Lazy money tracking
              </p>
              <h1
                id="login-v2-title"
                className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.045em] text-neutral-950 sm:text-6xl lg:text-7xl"
              >
                บันทึกการเงินแบบไม่ต้องเป๊ะทุกบาท
              </h1>
              <p className="max-w-xl text-pretty text-lg leading-8 text-neutral-600 sm:text-xl">
                สำหรับคนที่อยากรู้ว่าเงินหายไปไหน โดยไม่ต้องทำบัญชีละเอียดเกินชีวิตจริง
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:max-w-2xl">
              {productHighlights.map(({ title, description, Icon }) => (
                <div
                  key={title}
                  className="rounded-[1.75rem] border border-neutral-950/10 bg-white p-4 shadow-sm shadow-neutral-950/5 backdrop-blur-xl"
                >
                  <Icon aria-hidden="true" className="size-5 text-emerald-700" strokeWidth={1.8} />
                  <h2 className="mt-3 text-sm font-semibold leading-6 text-neutral-950">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-neutral-600">{description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-neutral-700">
              {setupSteps.map((step) => (
                <span
                  key={step}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-neutral-950/10 bg-white px-4 shadow-sm shadow-neutral-950/5"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-emerald-600"
                    strokeWidth={2}
                  />
                  {step}
                </span>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="login-v2-card-title"
            className="mx-auto w-full max-w-md rounded-[2.25rem] border border-neutral-950/10 bg-white p-3 shadow-2xl shadow-neutral-950/10 backdrop-blur-2xl sm:p-4"
          >
            <div className="rounded-[1.75rem] border border-neutral-950/10 bg-white p-5 shadow-inner shadow-white sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-700">เริ่มต้นฟรี</p>
                  <h2
                    id="login-v2-card-title"
                    className="mt-2 text-balance text-2xl font-semibold tracking-[-0.025em] text-neutral-950"
                  >
                    เข้าสู่สมุดเงินของคุณ
                  </h2>
                </div>
                <span className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-emerald-100 px-3 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200">
                  <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  Google OAuth
                </span>
              </div>

              <p className="mt-3 text-pretty text-sm leading-6 text-neutral-600">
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
                <GoogleLoginButton />
              </div>
              <p className="mt-3 text-center text-xs leading-5 text-neutral-500">
                <span translate="no">Lazy Ledger</span> ใช้บัญชีของคุณสำหรับการเข้าสู่ระบบเท่านั้น
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-neutral-950/10 bg-neutral-50 p-3">
                  <PiggyBank aria-hidden="true" className="size-5 text-emerald-700" strokeWidth={1.8} />
                  <p className="mt-3 font-medium text-neutral-950">ไม่ต้องผูกบัตร</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">เริ่มจากรายได้และหมวดที่ใช้จริง</p>
                </div>
                <div className="rounded-2xl border border-neutral-950/10 bg-neutral-50 p-3">
                  <ShieldCheck aria-hidden="true" className="size-5 text-sky-600" strokeWidth={1.8} />
                  <p className="mt-3 font-medium text-neutral-950">ไม่มีรหัสผ่านใหม่</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">ลดขั้นตอนด้วยบัญชี Google</p>
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="mt-3 overflow-hidden rounded-[1.75rem] border border-neutral-950/10 bg-white p-5 text-neutral-950 shadow-sm shadow-neutral-950/5"
            >
              <div className="flex items-center justify-between gap-4 text-sm text-neutral-500">
                <span>ภาพรวมเดือนนี้</span>
                <span className="tabular-nums">{todayLabel}</span>
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-neutral-500">เงินที่น่าจะเหลือ</p>
                  <p className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-neutral-950 tabular-nums">
                    {currencyFormatter.format(18420)}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800">
                  พอเห็นภาพ
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {categoryPreviewItems.map(({ name, amount, progress, Icon, tone }) => (
                  <div key={name} className="rounded-2xl bg-neutral-50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm shadow-neutral-950/5">
                          <Icon aria-hidden="true" className="size-5 text-neutral-700" strokeWidth={1.8} />
                        </span>
                        <span className="truncate text-sm font-medium text-neutral-700">{name}</span>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-neutral-950">
                        {currencyFormatter.format(amount)}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-200">
                      <div
                        className={`h-full rounded-full ${tone}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-neutral-950 px-4 py-3 text-sm font-medium text-white">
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
