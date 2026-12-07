"use client";

import { KeyRound, Loader2, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/components/language-provider";
import { pickText } from "@/lib/i18n";
import { requestPasswordResetOtp } from "@/lib/supabase/reset-otp-client";

interface SettingsPasswordResetCardProps {
  email: string | null;
}

export function SettingsPasswordResetCard({ email }: SettingsPasswordResetCardProps) {
  const { lang } = useLang();
  const t = (bn: string, en: string) => pickText(lang, bn, en);

  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSendResetLink() {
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

    setSending(true);
    const res = await requestPasswordResetOtp(cleanEmail);
    setSending(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    setCooldown(60);
    setStatus(
      t(
        "আপনার Email-এ Password Reset link পাঠানো হয়েছে। Inbox এবং Spam folder চেক করুন।",
        "A password reset link has been sent to your email. Please check your Inbox and Spam folder.",
      ),
    );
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
            {t("Password পরিবর্তন", "Reset Password")}
          </h2>
          <p className="text-sm text-slate-600">
            {t(
              "আপনার Account Email-এ Password Reset link পাঠিয়ে নিরাপদে Password পরিবর্তন করুন।",
              "Reset your password securely using a reset link sent to your account email.",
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

      <div className="pt-1">
        <button
          type="button"
          onClick={handleSendResetLink}
          disabled={!email || sending || cooldown > 0}
          className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-strong disabled:opacity-60 cursor-pointer"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          <span>
            {cooldown > 0
              ? t(`আবার Reset Link পাঠান (${cooldown}s)`, `Resend Reset Link (${cooldown}s)`)
              : t("Reset Link পাঠান", "Send Reset Link")}
          </span>
        </button>
      </div>
    </section>
  );
}
