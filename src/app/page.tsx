import { redirect } from "next/navigation";
import { getCurrentProfile, getPostAuthPath } from "@/lib/db/profiles";

export default async function Home() {
  const { user, profile } = await getCurrentProfile();

  if (!user || !profile) {
    redirect("/login");
  }

  redirect(getPostAuthPath(profile));
}
