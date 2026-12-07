"use client";

import { KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/language-provider";
import { StatusToast } from "@/components/status-toast";
import { PasswordInput } from "@/components/ui/password-input";
import { pickText } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";

interface SettingsPasswordResetCardProps {
  email: string | null;
}

type ResetStep = "idle" | "verify" | "new_password";

export function SettingsPasswordResetCard({ email }: SettingsPasswordResetCardProps) {
  const router = useRouter();
  const { lang } = useLang();
  const t = (bn: string, en: string) => pickText(lang, bn, en);

  const [step, setStep] = useState<ResetStep>("idle");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState<"send" | "verify" | "update" | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSendOtp() {
    setStatus(null);
    setError(null);

    const cleanEmail = email?.trim() ?? "";
    if (!cleanEmail) {
      setError(
        t(
          "এই অ্যাকাউন্টের Email পাওয়া যায়নি।",
          "No account email is available for password reset.",
        ),
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError(t("Supabase কনফিগার করা হয়নি।", "Supabase is not configured yet."));
      return;
    }

    setBusy("send");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/auth/confirm?next=/update-password`,
    });
    setBusy(null);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setCooldown(60);
    setStep("verify");
    setStatus(
      t(
        "আপনার Email-এ ৬ সংখ্যার OTP কোড পাঠানো হয়েছে। Inbox এবং Spam folder চেক করুন।",
        "A 6-digit OTP code has been sent to your email. Please check your Inbox and Spam folder.",
      ),
    );
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setError(null);

    const cleanEmail = email?.trim() ?? "";
    const cleanOtp = otp.trim();

    if (!cleanEmail) {
      setError(
        t(
          "এই অ্যাকাউন্টের Email পাওয়া যায়নি।",
          "No account email is available for password reset.",
        ),
      );
      return;
    }

    if (cleanOtp.length !== 6) {
      setError(
        t(
          "আপনার Email-এ পাঠানো ৬ সংখ্যার OTP কোডটি লিখুন।",
          "Please enter the 6-digit OTP code sent to your email.",
        ),
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError(t("Supabase কনফিগার করা হয়নি।", "Supabase is not configured yet."));
      return;
    }

    setBusy("verify");
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanOtp,
      type: "recovery",
    });
    setBusy(null);

    if (verifyError) {
      setError(
        verifyError.message ||
          t(
            "OTP কোডটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে।",
            "Invalid or expired OTP code.",
          ),
      );
      return;
    }

    setStep("new_password");
    setStatus(
      t(
        "OTP যাচাই সম্পন্ন হয়েছে। এখন নতুন Password সেট করুন।",
        "OTP verified. Now set your new password.",
      ),
    );
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setError(null);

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

    const supabase = createClient();
    if (!supabase) {
      setError(t("Supabase কনফিগার করা হয়নি।", "Supabase is not configured yet."));
      return;
    }

    setBusy("update");
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(null);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setStep("idle");
    setStatus(
      t(
        "Password সফলভাবে আপডেট হয়েছে।",
        "Password updated successfully.",
      ),
    );
    router.refresh();
  }

  function handleCancel() {
    setStep("idle");
    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setStatus(null);
  }

  return (
    <section
      id="reset-password"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4"
    >
      <div className="flex items-start gap-3">
        <div className="inline-flex rounded-xl bg-navy/10 p-2.5 text-navy shrink-0">
          <KeyRound className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-navy">
            {t("Password পরিবর্তন (OTP)", "Reset Password (OTP)")}
          </h2>
          <p className="text-sm text-slate-600">
            {t(
              "আপনার Account Email-এ ৬ সংখ্যার OTP কোড পাঠিয়ে নিরাপদে Password রিসেট করুন।",
              "Reset your password securely using a 6-digit OTP sent to your account email.",
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500 break-all">
            {t("Account Email:", "Account Email:")}{" "}
            <span className="font-medium text-slate-700">{email ?? "—"}</span>
          </p>
        </div>
      </div>

      {status && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {status}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
          {error}
        </div>
      )}

      {step === "idle" && (
        <div className="pt-1">
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={!email || busy !== null}
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-strong disabled:opacity-60 cursor-pointer"
          >
            {busy === "send" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            <span>{t("OTP কোড পাঠান", "Send OTP Code")}</span>
          </button>
        </div>
      )}

      {step === "verify" && (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="settings-reset-otp" className="block text-sm font-medium text-slate-700">
              {t("৬ সংখ্যার OTP কোড", "6-Digit OTP Code")}
            </label>
            <input
              id="settings-reset-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="h-12 w-full sm:max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-center font-mono text-xl font-bold tracking-[0.4em] text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
            />
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-strong disabled:opacity-60 cursor-pointer"
            >
              {busy === "verify" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>{t("OTP যাচাই করুন", "Verify OTP")}</span>
            </button>

            <button
              type="button"
              onClick={handleSendOtp}
              disabled={busy !== null || cooldown > 0}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              {busy === "send" && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {cooldown > 0
                  ? t(`আবার OTP পাঠান (${cooldown}s)`, `Resend OTP (${cooldown}s)`)
                  : t("আবার OTP পাঠান", "Resend OTP")}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={busy !== null}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
            >
              {t("বাতিল", "Cancel")}
            </button>
          </div>
        </form>
      )}

      {step === "new_password" && (
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="settings-new-password" className="block text-sm font-medium text-slate-700">
                {t("নতুন Password", "New Password")}
              </label>
              <PasswordInput
                id="settings-new-password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={setPassword}
                disabled={busy !== null}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-confirm-password"
                className="block text-sm font-medium text-slate-700"
              >
                {t("Password নিশ্চিত করুন", "Confirm Password")}
              </label>
              <PasswordInput
                id="settings-confirm-password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                disabled={busy !== null}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-strong disabled:opacity-60 cursor-pointer"
            >
              {busy === "update" && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{t("Password আপডেট করুন", "Update Password")}</span>
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={busy !== null}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
            >
              {t("বাতিল", "Cancel")}
            </button>
          </div>
        </form>
      )}

      <StatusToast
        message={error ?? status}
        tone={error ? "error" : "success"}
        onDismiss={() => {
          setError(null);
          setStatus(null);
        }}
      />
    </section>
  );
}
