import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeInternalPath } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const nextPath = sanitizeInternalPath(request.nextUrl.searchParams.get("next"));
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.redirect(new URL("/login?error=unconfigured", request.url));
  }

  // Handle default Supabase PKCE email links (?code=...)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      // PKCE verifier is missing when the link is opened in a different browser/device
      // than where sign-up was initiated. Redirect to verify-email so the user can
      // request a fresh link rather than seeing a raw technical error on the login page.
      const isPkceError =
        error.message.toLowerCase().includes("pkce") ||
        error.message.toLowerCase().includes("code verifier") ||
        error.message.toLowerCase().includes("flow state");

      if (isPkceError) {
        const pkceDest =
          nextPath === "/update-password"
            ? "/reset-password?error=pkce"
            : "/verify-email?error=pkce";
        return NextResponse.redirect(new URL(pkceDest, request.url));
      }

      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(error.message)}`, request.url),
      );
    }
  } else if (tokenHash && type) {
    // Handle custom token_hash email templates (?token_hash=...&type=...)
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (error) {
      if (type === "recovery") {
        return NextResponse.redirect(new URL("/reset-password?error=session_expired", request.url));
      }
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(error.message)}`, request.url),
      );
    }

    if (type === "recovery") {
      return NextResponse.redirect(new URL("/update-password", request.url));
    }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (nextPath === "/update-password") {
      return NextResponse.redirect(new URL("/reset-password?error=session_expired", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: "teacher" | "student" }>();

  if (!profile) {
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  if (nextPath) {
    return NextResponse.redirect(new URL(nextPath, request.url));
  }

  return NextResponse.redirect(
    new URL(profile.role === "teacher" ? "/teacher" : "/student", request.url),
  );
}
