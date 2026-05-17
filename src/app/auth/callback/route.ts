import { NextResponse, type NextRequest } from "next/server";
import { ensureProfile, getPostAuthPath } from "@/lib/db/profiles";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=missing_code", requestUrl.origin),
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("OAuth callback failed", error);
    return NextResponse.redirect(
      new URL("/login?error=auth_failed", requestUrl.origin),
    );
  }

  const user = data.session?.user;

  if (!user) {
    console.error("OAuth callback completed without a session user");
    return NextResponse.redirect(
      new URL("/login?error=auth_failed", requestUrl.origin),
    );
  }

  try {
    const profile = await ensureProfile(supabase, user.id);
    return NextResponse.redirect(new URL(getPostAuthPath(profile), requestUrl.origin));
  } catch (profileError) {
    console.error("OAuth callback profile lookup failed", profileError);
    return NextResponse.redirect(
      new URL("/login?error=profile_failed", requestUrl.origin),
    );
  }
}
