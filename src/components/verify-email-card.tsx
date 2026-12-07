"use client";

import { MailCheck, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/language-provider";
import { pickText } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/types";

interface VerifyEmailCardProps {
  initialEmail: string;
  /** Set to "pkce" when the verification link failed due to a PKCE session mismatch. */
  linkError?: string | null;
  /** Set to "unconfirmed" when redirected from login before email confirmation. */
  reason?: string | null;
}

export function VerifyEmailCard({ initialEmail, linkError, reason }: VerifyEmailCardProps) {
  const router = useRouter();
  const { lang } = useLang();
  const t = (bn: string, en: string) => pickText(lang, bn, en);

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured yet.");
      return;
    }

    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();

    if (!cleanEmail) {
      setError(
        t(
          "যে Email দিয়ে Sign up করেছেন সেটি লিখুন।",
          "Please enter the email address you signed up with.",
        ),
      );
      return;
    }

    if (cleanOtp.length !== 6) {
      setError(
        t(
          "আপনার Email-এ পাঠানো ৬ সংখ্যার Code-টি লিখুন।",
          "Please enter the 6-digit verification code sent to your email.",
        ),
      );
      return;
    }

    setVerifying(true);
    let { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanOtp,
      type: "signup",
    });

    if (verifyError || !data.user) {
      const magicResult = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanOtp,
        type: "magiclink",
      });
      if (!magicResult.error && magicResult.data.user) {
        data = magicResult.data;
        verifyError = null;
      }
    }

    if (verifyError || !data.user) {
      setError(
        verifyError?.message ??
          t(
            "Verification code সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে।",
            "Invalid or expired verification code.",
          ),
      );
      setVerifying(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle<{ role: UserRole }>();

    if (profile) {
      router.push(profile.role === "teacher" ? "/teacher" : "/student");
      router.refresh();
      return;
    }

    // Complete onboarding automatically if signup metadata was saved.
    const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
    const pendingRole =
      meta.pending_role === "teacher" || meta.pending_role === "student"
        ? (meta.pending_role as UserRole)
        : null;
    const pendingName =
      typeof meta.pending_name === "string" ? meta.pending_name.trim() : "";

    if (pendingRole && pendingName) {
      const { error: onboardError } = await supabase.rpc("complete_onboarding", {
        p_role: pendingRole,
        p_name: pendingName,
        p_teacher_code:
          pendingRole === "teacher" && typeof meta.pending_teacher_code === "string"
            ? meta.pending_teacher_code
            : null,
        p_roll:
          pendingRole === "student" && typeof meta.pending_roll === "string"
            ? meta.pending_roll
            : null,
        p_institution:
          pendingRole === "student" && typeof meta.pending_institution === "string"
            ? meta.pending_institution
            : null,
      });

      if (!onboardError) {
        router.push(pendingRole === "teacher" ? "/teacher" : "/student");
        router.refresh();
        return;
      }
    }

    router.push("/onboarding");
    router.refresh();
  }

  async function handleResend() {
    setStatus(null);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured yet.");
      return;
    }

    if (!email.trim()) {
      setError(
        t(
          "যে Email দিয়ে Sign up করেছেন সেটি লিখুন।",
          "Please enter the email address you signed up with.",
        ),
      );
      return;
    }

    setSending(true);
    const cleanEmail = email.trim();

    try {
      const apiRes = await fetch("/api/auth/resend-verification", {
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
        setSending(false);
        setError(apiJson.message ?? "Could not resend verification code.");
        return;
      }
      if (apiJson.usedCustomMailer) {
        setSending(false);
        setCooldown(60);
        setStatus(
          t(
            "নতুন Verification code পাঠানো হয়েছে! আপনার Inbox এবং Spam folder চেক করুন।",
            "New verification code sent! Please check your Inbox and Spam folder.",
          ),
        );
        return;
      }
    } catch {
      // Fall back to standard Supabase resend below.
    }

    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });
    setSending(false);

    if (resendError) {
      setError(resendError.message);
      return;
    }

    setCooldown(60);
    setStatus(
      t(
        "নতুন Verification code পাঠানো হয়েছে! আপনার Inbox এবং Spam folder চেক করুন।",
        "New verification code sent! Please check your Inbox and Spam folder.",
      ),
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-4 inline-flex rounded-xl bg-navy/10 p-3 text-navy">
        <MailCheck className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-bold text-navy">
        {t("আপনার Email যাচাই করুন", "Verify Your Email")}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {lang === "en"
          ? `Enter the 6-digit code sent to ${email ? email : "your email address"} to activate your ProsnoPro account.`
          : `${email ? `${email} ঠিকানায়` : "আপনার ঠিকানায়"} পাঠানো ৬ সংখ্যার code-টি লিখুন অথবা Email-এর লিংকে ক্লিক করে ProsnoPro Account চালু করুন।`}
      </p>

      {linkError === "pkce" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          <p className="font-semibold">
            {t("লিংকটি এই ব্রাউজারে কাজ করেনি।", "Verification link didn't work in this browser.")}
          </p>
          <p className="mt-0.5">
            {t(
              "সমস্যা নেই — আপনার Email থেকে ৬ সংখ্যার code-টি নিচে লিখুন অথবা নতুন Email পাঠান।",
              "No problem — enter the 6-digit code from your email below, or request a new email.",
            )}
          </p>
        </div>
      )}

      {reason === "unconfirmed" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          <p className="font-semibold">
            {t("আপনার Email এখনো যাচাই হয়নি।", "Your email is not verified yet.")}
          </p>
          <p className="mt-0.5">
            {t(
              "Sign in করার আগে নিচে ৬ সংখ্যার code দিয়ে যাচাই করুন অথবা নতুন Code পাঠান।",
              "Enter the 6-digit code below or resend a verification email before signing in.",
            )}
          </p>
        </div>
      )}

      {status && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {status}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            {t("Email", "Email")}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            {t("৬ সংখ্যার Verification Code", "6-Digit Verification Code")}
          </label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="h-12 w-full rounded-lg border border-slate-300 px-3 py-2 text-center font-mono text-xl font-bold tracking-[0.4em] text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
          />
        </div>

        <button
          type="submit"
          disabled={verifying || sending}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy/90 disabled:opacity-60 cursor-pointer"
        >
          {verifying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          <span>{t("Email যাচাই করুন", "Verify Email")}</span>
        </button>
      </form>

      <button
        type="button"
        onClick={handleResend}
        disabled={sending || verifying || cooldown > 0}
        className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>
          {cooldown > 0
            ? t(`আবার পাঠান (${cooldown}s)`, `Resend Code (${cooldown}s)`)
            : t("আবার Verification Code পাঠান", "Resend Verification Code")}
        </span>
      </button>

      <div className="mt-5 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
        <Link href="/login" className="font-semibold text-navy hover:underline">
          {t("Sign in পেজে ফিরে যান", "Back to Sign in")}
        </Link>
      </div>
    </div>
  );
}
