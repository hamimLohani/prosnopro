import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Checks whether the authenticated user's email is verified.
 * Uses JWT claims first for zero-latency local verification, and falls back
 * to `auth.getUser()` when `email_verified` is absent from the JWT payload.
 */
export async function resolveEmailVerified(
  supabase: SupabaseClient,
  claims: Record<string, unknown> | null | undefined,
): Promise<boolean> {
  if (!claims) return false;
  if (claims.email_verified === true) return true;

  const userMeta = claims.user_metadata;
  if (
    userMeta &&
    typeof userMeta === "object" &&
    (userMeta as Record<string, unknown>).email_verified === true
  ) {
    return true;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  return Boolean(user?.email_confirmed_at);
}
