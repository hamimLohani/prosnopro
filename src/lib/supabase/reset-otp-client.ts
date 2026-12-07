import { createClient } from "@/lib/supabase/client";

/**
 * Requests a 6-digit password-reset OTP via the custom Gmail SMTP endpoint
 * when configured, falling back to Supabase's built-in mailer otherwise.
 */
export async function requestPasswordResetOtp(
  email: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const cleanEmail = email.trim();

  try {
    const apiRes = await fetch("/api/auth/send-reset-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail }),
    });
    const apiJson = (await apiRes.json()) as {
      ok?: boolean;
      usedCustomMailer?: boolean;
      message?: string;
    };
    if (!apiRes.ok || apiJson.ok === false) {
      return { ok: false, message: apiJson.message ?? "Could not send password reset OTP." };
    }
    if (apiJson.usedCustomMailer) {
      return { ok: true };
    }
  } catch {
    // Fall back to standard Supabase client method below.
  }

  const supabase = createClient();
  if (!supabase) {
    return { ok: false, message: "Supabase is not configured yet." };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: `${window.location.origin}/auth/confirm?next=/update-password`,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true };
}
