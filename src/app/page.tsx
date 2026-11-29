import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { pickText } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";
import { getCurrentUserContext } from "@/lib/supabase/server";

export default async function HomePage() {
  const [ctx, lang] = await Promise.all([getCurrentUserContext(), getServerLang()]);
  const t = (bn: string, en: string) => pickText(lang, bn, en);
  const dashboardHref =
    ctx.profile?.role === "teacher"
      ? "/teacher"
      : ctx.profile?.role === "student"
        ? "/student"
        : "/onboarding";

  const corePillars = [
    {
      icon: WifiOff,
      tone: "bg-emerald-100 text-emerald-700",
      title: t("Offline-Safe পরীক্ষা", "Offline-Safe Exam Runner"),
      desc: t(
        "দুর্বল 3G/4G-তেও উত্তর ফোনে Save থাকে এবং নেটওয়ার্ক ফিরলে Auto-Sync হয়।",
        "Answers stay saved locally on weak 3G/4G and sync automatically when online.",
      ),
    },
    {
      icon: Sparkles,
      tone: "bg-amber-100 text-amber-700",
      title: t("৫ ভাবে প্রশ্ন তৈরি", "5-Way Question Authoring"),
      desc: t(
        "Manual, Bulk Paste, Question Bank, নিজস্ব AI Key ও PDF Import — সব এক জায়গায়।",
        "Manual, Bulk Paste, Question Bank, BYOK AI, and client-side PDF Import.",
      ),
    },
    {
      icon: Lock,
      tone: "bg-navy/10 text-navy",
      title: t("Anti-Cheat ও Live Monitor", "Anti-Cheat & Live Monitor"),
      desc: t(
        "Single-session লক, Tab-switch ট্র্যাকিং, Watermark ও লাইভ মনিটরিং।",
        "Single-session lock, tab-switch tracking, dynamic watermark, and live monitor.",
      ),
    },
    {
      icon: FileSpreadsheet,
      tone: "bg-purple-100 text-purple-700",
      title: t("Analytics ও Instant Export", "Analytics & Instant Export"),
      desc: t(
        "প্রশ্নভিত্তিক সঠিকতার হারসহ Excel, CSV, Word (.docx) ও Print/PDF Export।",
        "Question-wise accuracy analytics plus Excel, CSV, Word (.docx), and Print/PDF.",
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar ctx={ctx} />

      <main className="flex-1">
        {/* Fancy Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-navy/[0.05] via-white to-slate-50/70">
          {/* Subtle decorative glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-amber/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-12 h-72 w-72 rounded-full bg-navy/10 blur-3xl"
          />

          <div className="relative mx-auto max-w-4xl px-4 py-10 sm:py-16">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-900 shadow-xs">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>
                    {t(
                      "বাংলা & English • Mobile-First MCQ Exam",
                      "Bangla & English • Mobile-First MCQ Platform",
                    )}
                  </span>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                  {t(
                    "স্মার্ট অনলাইন MCQ পরীক্ষা — দ্রুত, নিরাপদ ও মোবাইল-বান্ধব।",
                    "Smart online MCQ exams — fast, tamper-resistant, and mobile-first.",
                  )}
                </h1>

                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  {t(
                    "শিক্ষকরা এক কোডেই টাইমড Exam প্রকাশ করতে পারেন — Manual, AI বা PDF থেকে প্রশ্ন যোগ করে। শিক্ষার্থীরা কয়েক সেকেন্ডেই জয়েন করে এবং দুর্বল নেটওয়ার্কেও উত্তর অফলাইনে Save থাকে।",
                    "Teachers publish timed MCQ exams with a single code using Manual, Bulk Paste, Bank, AI, or PDF import. Students join in seconds with automatic offline backup.",
                  )}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                  {ctx.userId ? (
                    <Link
                      href={dashboardHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-strong"
                    >
                      <span>{t("Dashboard খুলুন", "Open Dashboard")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/signup/student"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-strong"
                      >
                        <span>{t("Student হিসেবে জয়েন করুন", "Join as Student")}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href="/signup/teacher"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50"
                      >
                        <span>{t("Teacher Account খুলুন", "Create Teacher Account")}</span>
                      </Link>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {t("Offline ব্যাকআপ", "Offline Auto-Save")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {t("KaTeX গণিত সূত্র", "KaTeX Math")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {t("Excel / Word Export", "Excel / Word Export")}
                  </span>
                </div>

                {!ctx.userId && (
                  <p className="text-xs text-slate-500">
                    {t("আগে থেকেই Account আছে?", "Already have an account?")}{" "}
                    <Link href="/login" className="font-semibold text-navy hover:underline">
                      {t("Sign in করুন", "Sign in")}
                    </Link>
                  </p>
                )}
              </div>

              {/* Right Live Exam Card Preview */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-lg shadow-navy/5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-navy">
                        {t("পদার্থবিজ্ঞান ১ম পত্র • মডেল টেস্ট", "Physics 1st Paper • Model Test")}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {t("ফোনে সংরক্ষিত ও Synced", "Saved locally & Synced")}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-navy/10 px-2.5 py-1 font-mono text-xs font-bold text-navy shrink-0">
                      <Clock className="h-3.5 w-3.5" />
                      24:18
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                      {t(
                        "১. নিচের কোনটি নিউটনের গতির ২য় সূত্র প্রকাশ করে?",
                        "1. Which equation represents Newton's second law of motion?",
                      )}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <div className="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600">
                        {t("ক)", "A)")} F = mv
                      </div>
                      <div className="rounded-lg border-2 border-navy bg-navy/5 px-2.5 py-2 font-semibold text-navy">
                        {t("খ)", "B)")} F = ma
                      </div>
                      <div className="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600">
                        {t("গ)", "C)")} F = m/a
                      </div>
                      <div className="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600">
                        {t("ঘ)", "D)")} F = mv²
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Activity className="h-3.5 w-3.5 text-amber-600" />
                      {t("Live Monitor সক্রিয়", "Live Monitor Active")}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                      CODE: PHY101
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars Strip */}
        <section className="mx-auto max-w-4xl px-4 pt-8 sm:pt-12">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {corePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs transition hover:border-slate-300"
                >
                  <div className={`inline-flex rounded-lg p-2 ${pillar.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">{pillar.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-600">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Student & Teacher Workflows */}
        <section className="mx-auto max-w-4xl px-4 py-8 sm:py-10 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex rounded-lg bg-amber-100 p-2 text-amber-700">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {t("Student-দের জন্য", "For Students")}
                </h2>
              </div>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-600">
                <li>{t("Google বা Email দিয়ে একবার Sign in করুন।", "Sign in once with Google or Email.")}</li>
                <li>{t("Teacher Code ও Exam Code দিয়ে কয়েক সেকেন্ডে জয়েন করুন।", "Join in seconds with your Teacher Code and Exam Code.")}</li>
                <li>{t("উত্তর দিন — অফলাইনে Save থাকবে, পরে ফলাফল ও Practice দেখুন।", "Tap answers — saved offline, then review results & practice anytime.")}</li>
              </ol>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex rounded-lg bg-navy/10 p-2 text-navy">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {t("Teacher-দের জন্য", "For Teachers")}
                </h2>
              </div>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-600">
                <li>{t("Exam তৈরি করুন এবং Manual, Paste, Bank, AI বা PDF থেকে প্রশ্ন দিন।", "Create exams and add questions via Manual, Paste, Bank, AI, or PDF.")}</li>
                <li>{t("Preview যাচাই করে Publish করুন ও কোড শেয়ার করুন।", "Preview, publish, and share your Teacher + Exam codes.")}</li>
                <li>{t("Live Monitor করুন এবং Excel, CSV, Word বা Print/PDF Export নিন।", "Monitor live and export results in Excel, CSV, Word, or Print/PDF.")}</li>
              </ol>
            </div>
          </div>

          {/* Bottom Feature Showcase CTA */}
          <div className="rounded-2xl bg-gradient-to-r from-navy to-navy-strong p-5 sm:p-6 text-white shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold">
                  {t(
                    "ProsnoPro-এর সব ফিচার বিস্তারিত দেখুন",
                    "Explore every feature built into ProsnoPro",
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-slate-200">
                  {t(
                    "BYOK AI, Client-side PDF Import, Anti-Cheat, Analytics ও বাংলা/English সাপোর্ট সম্পর্কে জানুন।",
                    "Learn about BYOK AI, client-side PDF Import, anti-cheat, analytics, and bilingual math.",
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href="/about"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs sm:text-sm font-bold text-navy hover:bg-amber-hover"
                >
                  <span>{t("সব ফিচার দেখুন", "View All Features")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!ctx.userId && (
                  <Link
                    href="/signup"
                    className="inline-flex min-h-[42px] items-center rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/20"
                  >
                    {t("ফ্রি শুরু করুন", "Start Free")}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-500">
        <div className="mx-auto flex flex-wrap max-w-4xl items-center justify-between gap-3 px-4">
          <span>ProsnoPro • Online MCQ Exam Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-slate-800">
              {t("সম্পর্কে (About)", "About")}
            </Link>
            <Link href="/privacy" className="hover:text-slate-800">
              {t("গোপনীয়তা নীতি", "Privacy Notice")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
