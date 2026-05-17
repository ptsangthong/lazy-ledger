import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/db/profiles";

export default async function EntryPage() {
  const { user, profile } = await getCurrentProfile();

  if (!user || !profile) {
    redirect("/login");
  }

  if (!profile.onboarded) {
    redirect("/onboarding");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-10 text-neutral-50">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/10 p-6 text-center shadow-2xl shadow-black/30 backdrop-blur">
        <p className="text-sm text-neutral-300">พร้อมใช้งานแล้ว</p>
        <h1 className="mt-2 text-2xl font-semibold">หน้าบันทึกรายจ่าย</h1>
        <p className="mt-3 text-sm text-neutral-300">
          Phase 3 จะเปลี่ยนหน้านี้เป็น Quick Entry สำหรับบันทึกรายจ่ายในไม่กี่วินาที
        </p>
      </div>
    </main>
  );
}
