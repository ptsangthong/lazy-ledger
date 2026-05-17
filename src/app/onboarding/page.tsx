import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { getCurrentProfile } from "@/lib/db/profiles";

export default async function OnboardingPage() {
  const { user, profile } = await getCurrentProfile();

  if (!user || !profile) {
    redirect("/login");
  }

  if (profile.onboarded) {
    redirect("/entry");
  }

  return (
    <>
      <a
        href="#onboarding-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-[#5675B9] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#5675B9]/20 transition-transform duration-150 focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-[#5D84DA]/40 motion-reduce:transition-none"
      >
        ข้ามไปตั้งค่า
      </a>
      <main
        id="onboarding-content"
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
          <div className="absolute -top-[24%] right-[-18%] h-[52%] w-[75%] rounded-full bg-[#5D84DA]/14 blur-3xl" />
          <div className="absolute -bottom-[22%] left-[-22%] h-[58%] w-[86%] rounded-full bg-[#C49A7A]/18 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/45 to-transparent" />
        </div>

        <OnboardingFlow initialMonthlyIncome={profile.monthly_income ?? 0} />
      </main>
    </>
  );
}
