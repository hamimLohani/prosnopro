import assert from "node:assert/strict";
import test from "node:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildAuthEmailHtml } from "../src/lib/mail.ts";
import { resolveEmailVerified } from "../src/lib/supabase/auth-helpers.ts";

function makeMockSupabase(emailConfirmedAt: string | null): SupabaseClient {
  return {
    auth: {
      getUser: async () => ({
        data: { user: emailConfirmedAt ? { email_confirmed_at: emailConfirmedAt } : null },
        error: null,
      }),
    },
  } as unknown as SupabaseClient;
}

test("resolveEmailVerified rejects spoofed user_metadata.email_verified", async () => {
  const supabase = makeMockSupabase(null);
  const verified = await resolveEmailVerified(supabase, {
    sub: "user-1",
    user_metadata: { email_verified: true },
  });
  assert.equal(verified, false);
});

test("resolveEmailVerified accepts top-level JWT claim email_verified=true", async () => {
  const supabase = makeMockSupabase(null);
  const verified = await resolveEmailVerified(supabase, {
    sub: "user-1",
    email_verified: true,
  });
  assert.equal(verified, true);
});

test("resolveEmailVerified falls back to user.email_confirmed_at", async () => {
  const supabase = makeMockSupabase("2026-12-07T10:00:00Z");
  const verified = await resolveEmailVerified(supabase, { sub: "user-1" });
  assert.equal(verified, true);
});

test("buildAuthEmailHtml omits OTP box for recovery and keeps reset link", () => {
  const html = buildAuthEmailHtml({
    kind: "recovery",
    otp: "654321",
    actionLink: "https://prosnopro.example/auth/confirm?token_hash=abc&type=recovery",
  });
  assert.equal(html.includes("654321"), false);
  assert.equal(html.includes("Password Reset OTP"), false);
  assert.equal(html.includes("Reset Password"), true);
  assert.equal(
    html.includes("https://prosnopro.example/auth/confirm?token_hash=abc&amp;type=recovery"),
    true,
  );
});

test("buildAuthEmailHtml includes OTP box and verification link for signup", () => {
  const html = buildAuthEmailHtml({
    kind: "signup",
    otp: "123456",
    actionLink: "https://prosnopro.example/auth/confirm?token_hash=xyz&type=signup",
  });
  assert.equal(html.includes("123456"), true);
  assert.equal(html.includes("Verification Code"), true);
  assert.equal(html.includes("Or Verify via Link"), true);
});
