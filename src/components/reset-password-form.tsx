"use client";

import { KeyRound, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/language-provider";
import { PasswordInput } from "@/components/ui/password-input";
import { pickText } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { requestPasswordResetOtp } from "@/lib/supabase/reset-otp-client";
import type { UserRole } from "@/lib/types";

interface ResetPasswordFormProps {
  mode: "request" | "update";
  initialError?: string | null;
}

type RequestStep = "email" | "sent" | "update";

export function ResetPasswordForm({ mode, initialError = null }: ResetPasswordFormProps) {
  const router = useRouter();
  const { lang } = useLang();
  const t = (bn: string, en: string) => pickText(lang, bn, en);

  const [step, setStep] = useState<RequestStep>(mode === "update" ? "update" : "email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function sendResetEmail(cleanEmail: string) {
    const res = await requestPasswordResetOtp(cleanEmail);
    if (!res.ok) {
      setError(res.message);
      return false;
    }

    setCooldown(60);
    return true;
  }

  async function redirectAfterPasswordUpdate() {
    const supabase = createClient();
    if (!supabase) {
      router.push("/login");
      router.refresh();
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      router.refresh();
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle<{ role: UserRole }>();

    if (!profile) {
      router.push("/onboarding");
    } else {
      router.push(profile.role === "teacher" ? "/teacher" : "/student");
    }
    router.refresh();
  }

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError(t("আপনার Account Email লিখুন।", "Please enter your account email."));
      return;
    }

    setLoading(true);
    const ok = await sendResetEmail(cleanEmail);
    setLoading(false);

    if (!ok) return;

    setStep("sent");
    setMessage(
      t(
        "এই Email-এ Account থাকলে একটি Password Reset link পাঠানো হয়েছে। আপনার Inbox এবং Spam folder চেক করুন।",
        "If an account exists for this email, a password reset link has been sent. Please check your Inbox and Spam folder.",
      ),
    );
  }

  async function handleResendLink() {
    setMessage(null);
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || cooldown > 0) return;

    setResending(true);
    const ok = await sendResetEmail(cleanEmail);
    setResending(false);

    if (ok) {
      setMessage(
        t(
          "নতুন Reset link পাঠানো হয়েছে! আপনার Inbox এবং Spam folder চেক করুন।",
          "New reset link sent! Please check your Inbox and Spam folder.",
        ),
      );
    }
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured yet.");
      return;
    }

    if (password.length < 8) {
      setError(
        t(
          "Password কমপক্ষে ৮ অক্ষরের হতে হবে।",
          "Password must be at least 8 characters long.",
        ),
      );
      return;
    }
    if (password !== confirmPassword) {
      setError(t("দুটি Password মিলছে না।", "Passwords do not match."));
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage(
      t(
        "Password আপডেট হয়েছে। Dashboard-এ নেওয়া হচ্ছে...",
        "Password updated. Redirecting to your dashboard...",
      ),
    );
    await redirectAfterPasswordUpdate();
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-4 inline-flex rounded-xl bg-navy/10 p-3 text-navy">
        <KeyRound className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-bold text-navy">
        {step === "update"
          ? t("নতুন Password সেট করুন", "Set New Password")
          : step === "sent"
            ? t("আপনার Email চেক করুন", "Check Your Email")
            : t("Password Reset করুন", "Reset Password")}
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        {step === "update"
          ? t(
              "একটি শক্তিশালী Password দিন (কমপক্ষে ৮ অক্ষর)।",
              "Choose a strong password (at least 8 characters).",
            )
          : step === "sent"
            ? t(
                `${email} ঠিকানায় পাঠানো Reset link-এ ক্লিক করে নতুন Password সেট করুন।`,
                `Click the reset link sent to ${email} to set a new password.`,
              )
            : t(
                "আপনার Account Email লিখুন, আমরা একটি Password Reset link পাঠিয়ে দেব।",
                "Enter your account email and we will send you a password reset link.",
              )}
      </p>

      {initialError === "pkce" && step === "email" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          {t(
            "Reset লিংকটি এই ব্রাউজারে কাজ করেনি। অনুগ্রহ করে এই ব্রাউজারেই আবার Reset link অনুরোধ করুন।",
            "The reset link didn't work in this browser. Please request a new reset link in this same browser.",
          )}
        </div>
      )}

      {initialError === "session_expired" && step === "email" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          {t(
            "Password reset সেশনটির মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার Email দিয়ে Reset link অনুরোধ করুন।",
            "Your password reset session has expired. Please request a new reset link below.",
          )}
        </div>
      )}

      {message && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
          {error}
        </div>
      )}

      {step === "email" && (
        <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700">
              {t("Email ঠিকানা", "Email Address")}
            </label>
            <input
              id="reset-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base sm:text-sm focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-strong disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{t("Reset Link পাঠান", "Send Reset Link")}</span>
          </button>
        </form>
      )}

      {step === "sent" && (
        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={handleResendLink}
            disabled={resending || loading || cooldown > 0}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            {resending && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {cooldown > 0
                ? t(`আবার পাঠান (${cooldown}s)`, `Resend Reset Link (${cooldown}s)`)
                : t("আবার Reset Link পাঠান", "Resend Reset Link")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("email");
              setError(null);
              setMessage(null);
            }}
            disabled={loading || resending}
            className="w-full py-1.5 text-xs font-medium text-slate-600 hover:text-navy cursor-pointer"
          >
            {t("অন্য Email ব্যবহার করুন", "Use a different email")}
          </button>
        </div>
      )}

      {step === "update" && (
        <form onSubmit={handleUpdatePassword} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="block text-sm font-medium text-slate-700">
              {t("নতুন Password", "New Password")}
            </label>
            <PasswordInput
              id="new-password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-700">
              {t("Password নিশ্চিত করুন", "Confirm Password")}
            </label>
            <PasswordInput
              id="confirm-password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-strong disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{t("Password আপডেট করুন", "Update Password")}</span>
          </button>
        </form>
      )}

      <div className="mt-5 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
        <Link href="/login" className="font-semibold text-navy hover:underline">
          {t("Sign in পেজে ফিরে যান", "Back to Sign in")}
        </Link>
      </div>
    </div>
  );
}
