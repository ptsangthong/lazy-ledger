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
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#fafafa,_#e5e5e5)] px-4 py-6 text-neutral-950 sm:py-10">
      <OnboardingFlow initialMonthlyIncome={profile.monthly_income ?? 0} />
    </main>
  );
}
