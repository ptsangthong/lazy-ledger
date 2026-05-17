import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type Profile = Tables<"profiles">;

export async function ensureProfile(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<Profile> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load profile", error);
    throw new Error("ไม่สามารถโหลดโปรไฟล์ได้");
  }

  if (profile) {
    return profile;
  }

  const { data: createdProfile, error: createError } = await supabase
    .from("profiles")
    .upsert({ id: userId }, { onConflict: "id" })
    .select("*")
    .single();

  if (createError) {
    console.error("Failed to create profile", createError);
    throw new Error("ไม่สามารถสร้างโปรไฟล์ได้");
  }

  return createdProfile;
}

export async function getCurrentProfile(): Promise<{
  user: User | null;
  profile: Profile | null;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    if (error.name === "AuthSessionMissingError") {
      return { user: null, profile: null };
    }

    console.error("Failed to read authenticated user", error);
    throw new Error("ไม่สามารถตรวจสอบสถานะเข้าสู่ระบบได้");
  }

  if (!user) {
    return { user: null, profile: null };
  }

  const profile = await ensureProfile(supabase, user.id);

  return { user, profile };
}

export function getPostAuthPath(profile: Profile) {
  return profile.onboarded ? "/entry" : "/onboarding";
}
