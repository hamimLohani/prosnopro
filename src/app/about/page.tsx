import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Database,
  Download,
  FileText,
  Globe,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { pickText } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";
import { getCurrentUserContext } from "@/lib/supabase/server";

export default async function AboutPage() {
  const [ctx, lang] = await Promise.all([getCurrentUserContext(), getServerLang()]);
  const t = (bn: string, en: string) => pickText(lang, bn, en);

  const highlights = [
    {
      value: "5",
      label: t("প্রশ্ন তৈরির মাধ্যম", "Question Creation Modes"),
    },
    {
      value: "4",
      label: t("BYOK AI প্রোভাইডার", "BYOK AI Providers"),
    },
    {
      value: "4",
      label: t("Export ও Print ফরম্যাট", "Export & Print Formats"),
    },
    {
      value: "BN / EN",
      label: t("পূর্ণ দ্বিভাষিক UI", "Full Bilingual Interface"),
    },
  ];

  const teacherFeatures = [
    {
      icon: Clock,
      title: t("নমনীয় Exam সেটিংস ও শিডিউল", "Flexible Exam Settings & Scheduling"),
      desc: t(
        "বিষয়, শ্রেণি, মাধ্যম (বাংলা/English), সময়সীমা, ২–৫টি Option, নেগেটিভ মার্কিং, প্রশ্ন ও অপশন Shuffle এবং নির্ধারিত Open/Close সময় সেট করুন।",
        "Configure subject, class/level, medium (Bangla/English), duration, 2–5 options, negative marking, question/option shuffling, and scheduled open/close windows.",
      ),
    },
    {
      icon: Sparkles,
      title: t("৫ ভাবে প্রশ্ন তৈরি (Manual থেকে AI ও PDF)", "5-Way Question Authoring"),
      desc: t(
        "Manual ফর্ম, Bulk Paste (Word/Notepad/WhatsApp থেকে AI ছাড়াই), Question Bank, নিজস্ব AI Key (Gemini, Groq, OpenAI, Anthropic) এবং Browser-ভিত্তিক PDF Import।",
        "Author via Manual form, Bulk Paste (from Word/Notepad/WhatsApp without AI), Question Bank, BYOK AI (Gemini, Groq, OpenAI, Anthropic), and browser-based PDF Import.",
      ),
    },
    {
      icon: Database,
      title: t("ব্যক্তিগত ও Shared Question Bank", "Personal & Shared Question Bank"),
      desc: t(
        "Manual, Bulk Paste, AI বা PDF থেকে প্রশ্ন সরাসরি Bank-এ সংরক্ষণ করুন। Private বা Shared হিসেবে রাখুন এবং যেকোনো Exam-এ এক ক্লিকে Import করুন।",
        "Save questions from Manual, Bulk Paste, AI, or PDF directly to your Bank. Keep items private or shared and import into any exam in one click.",
      ),
    },
    {
      icon: ClipboardCheck,
      title: t("Publish-পূর্ব Preview, Duplicate ও Re-grade", "Pre-Publish Review, Duplicate & Re-grade"),
      desc: t(
        "Publish করার আগে পুরো Exam Preview ও validation checklist যাচাই করুন। পরীক্ষা চলাকালে বা পরে প্রশ্ন সংশোধন করলে এক ক্লিকেই সব উত্তরপত্র Re-grade করুন।",
        "Check every question in Student Preview with automated validation before publishing. Re-grade submitted attempts in one click if a question is updated.",
      ),
    },
  ];

  const studentFeatures = [
    {
      icon: CheckCircle2,
      title: t("Teacher Code ও Exam Code-এ দ্রুত জয়েন", "Instant Join with Teacher & Exam Codes"),
      desc: t(
        "কোনো জটিল লিংক ছাড়াই শিক্ষকের ইউনিক Teacher Code এবং Exam Code দিয়ে কয়েক সেকেন্ডেই পরীক্ষায় অংশ নিন।",
        "Join an exam in seconds using your teacher's unique Teacher Code and Exam Code — no complex links needed.",
      ),
    },
    {
      icon: WifiOff,
      title: t("Offline-Safe Exam Runner ও Auto-Sync", "Offline-Safe Exam Runner & Auto-Sync"),
      desc: t(
        "দুর্বল 3G/4G নেটওয়ার্কেও প্রতিটি উত্তর সাথে সাথে ফোনে Save থাকে। নেটওয়ার্ক ফিরলে স্বয়ংক্রিয়ভাবে Server-এ ব্যাকআপ হয় এবং সময় শেষে Auto-Submit হয়।",
        "Every tap is saved locally on your phone even on weak 3G/4G, syncs automatically when back online, and auto-submits when time expires.",
      ),
    },
    {
      icon: FileText,
      title: t("ফলাফল, সঠিক উত্তর ও ব্যাখ্যা", "Results, Answer Key & Explanations"),
      desc: t(
        "শিক্ষকের সেট করা নিয়ম অনুযায়ী (জমা দেওয়ার পর, Exam বন্ধ হলে বা Manual Release) বিস্তারিত নম্বর, সঠিক উত্তর ও ব্যাখ্যা দেখুন।",
        "View detailed scores, correct answers, and explanations based on the teacher's release mode (after submit, after close, or manual).",
      ),
    },
    {
      icon: Search,
      title: t("Practice Search মোড", "Student Practice Search Mode"),
      desc: t(
        "পূর্ববর্তী ও Shared Exam-এর প্রশ্ন বিষয়, শ্রেণি, মাধ্যম ও কীওয়ার্ড দিয়ে খুঁজে নিয়ে অনুশীলন করুন (চলমান পরীক্ষা থাকলে স্বয়ংক্রিয়ভাবে লক থাকে)।",
        "Search past and shared practice questions by subject, class, medium, and keyword with interactive answer reveal (locked during active exams).",
      ),
    },
  ];

  const securityFeatures = [
    {
      icon: Lock,
      title: t("Single Active Session লক", "Single Active Session Lock"),
      desc: t(
        "একই সময়ে একাধিক Tab বা ডিভাইসে পরীক্ষা খুললে আগের সেশনটি স্বয়ংক্রিয়ভাবে লক হয়ে যায় এবং শিক্ষককে সতর্ক করা হয়।",
        "Opening an active attempt in another browser tab or device locks the previous window and logs a takeover event.",
      ),
    },
    {
      icon: ShieldAlert,
      title: t("Anti-Cheat ও Violation ট্র্যাকিং", "Anti-Cheat & Violation Tracking"),
      desc: t(
        "Tab switch, Window blur, Fullscreen exit, Copy চেষ্টা, বাইরে কাটানো সময় এবং প্রতিটি জয়েন ইভেন্ট (IP ও ডিভাইস তথ্যসহ) রেকর্ড হয়।",
        "Tracks tab switches, window blurs, fullscreen exits, copy attempts, away seconds, and entry events with IP & device metadata.",
      ),
    },
    {
      icon: ShieldCheck,
      title: t("হালকা SVG Watermark ও RLS নিরাপত্তা", "Dynamic Watermark & Row-Level Security"),
      desc: t(
        "পরীক্ষার স্ক্রিনে শিক্ষার্থীর নাম ও রোলসহ হালকা SVG Watermark থাকে। Supabase RLS দিয়ে প্রতিটি ডেটা সুরক্ষিত থাকে।",
        "A lightweight repeating SVG watermark displays student identity during exams, backed by strict Supabase Row-Level Security policies.",
      ),
    },
    {
      icon: KeyRound,
      title: t("Encrypted BYOK AI ও Zero-Storage PDF", "Encrypted BYOK AI & Zero-Storage PDF"),
      desc: t(
        "শিক্ষকের নিজস্ব AI Key AES-256-GCM এনক্রিপশনে সংরক্ষিত থাকে এবং PDF ফাইল Server-এ Save না করেই সরাসরি Browser-এ পড়া হয়।",
        "Teacher AI keys are encrypted at rest with AES-256-GCM, and PDFs are parsed client-side in the browser with 0 bytes stored on the server.",
      ),
    },
  ];

  const analyticsAndPlatform = [
    {
      icon: Activity,
      title: t("Live Exam Monitor", "Live Exam Monitor"),
      desc: t(
        "কে পরীক্ষা শুরু করেছে, কতগুলো উত্তর দিয়েছে, কে জমা দিয়েছে এবং কার কতগুলো Violation হয়েছে তা লাইভ দেখুন।",
        "Watch who joined, live progress, submissions, and violation counts in real time.",
      ),
    },
    {
      icon: BarChart3,
      title: t("প্রশ্নভিত্তিক Analytics", "Question-Wise Analytics"),
      desc: t(
        "প্রতিটি প্রশ্নে কত শতাংশ শিক্ষার্থী সঠিক উত্তর দিয়েছে এবং কোন ভুল অপশনটি সবচেয়ে বেশি বেছে নিয়েছে তা বিশ্লেষণ করুন।",
        "Inspect per-question accuracy percentages and the most commonly chosen distractor for every MCQ.",
      ),
    },
    {
      icon: Download,
      title: t("Excel, CSV, Word (.docx) ও Print/PDF", "Excel, CSV, Word (.docx) & Print/PDF"),
      desc: t(
        "এক ক্লিকেই ফলাফল Excel (.xlsx) ও CSV-তে এবং প্রশ্নপত্র বা উত্তরপত্র Word (.docx) ও A4 Print/PDF-এ Export করুন।",
        "Export results to Excel (.xlsx) and CSV, or export question papers and answer keys to Word (.docx) and clean A4 Print/PDF.",
      ),
    },
    {
      icon: Globe,
      title: t("বাংলা, English ও KaTeX গণিত", "Bangla, English & KaTeX Math"),
      desc: t(
        "সারা অ্যাপে বাংলা ও English ভাষা সুইচ এবং $...$ ও $$...$$ সিনট্যাক্সে পদার্থবিজ্ঞান, রসায়ন ও গণিতের জটিল সূত্র প্রদর্শন।",
        "Instant Bangla/English UI switching plus crisp $...$ and $$...$$ KaTeX equation rendering for math, physics, and chemistry.",
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar ctx={ctx} />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-3 py-6 sm:px-4 sm:py-10">
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-navy/[0.04] via-white to-amber-50/40 p-5 sm:p-8 shadow-sm">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              <Smartphone className="h-3.5 w-3.5 text-amber-700" />
              <span>{t("ProsnoPro সম্পর্কে", "About ProsnoPro")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy">
              {t(
                "স্কুল, কলেজ ও বিশ্ববিদ্যালয়ের জন্য পূর্ণাঙ্গ বাংলা ও English অনলাইন MCQ Exam প্ল্যাটফর্ম",
                "Complete Bangla & English online MCQ exam platform for schools, colleges & universities",
              )}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {t(
                "ProsnoPro (প্রশ্নপ্রো) তৈরি করা হয়েছে যেন শিক্ষকরা দ্রুত প্রশ্ন তৈরি, প্রকাশ ও লাইভ মনিটর করতে পারেন এবং শিক্ষার্থীরা মোবাইল থেকেই দুর্বল নেটওয়ার্কেও নিরাপদভাবে পরীক্ষা দিতে পারে।",
                "ProsnoPro is built so teachers can author, publish, and monitor timed MCQ exams effortlessly while students take tests reliably from their phones even on weak connections.",
              )}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-3 shadow-xs"
              >
                <p className="text-lg sm:text-xl font-extrabold text-navy">{item.value}</p>
                <p className="text-xs text-slate-600">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Teacher Suite */}
        <section className="space-y-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex rounded-lg bg-navy/10 p-1.5 text-navy">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-navy">
              {t("১. Teacher-দের পরীক্ষা ও প্রশ্ন তৈরির সুবিধা", "1. Teacher Exam & Authoring Suite")}
            </h2>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {teacherFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2 shadow-xs"
                >
                  <div className="inline-flex rounded-lg bg-navy/10 p-2 text-navy">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Student Experience */}
        <section className="space-y-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex rounded-lg bg-amber-100 p-1.5 text-amber-700">
              <GraduationCap className="h-4 w-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-navy">
              {t("২. Student-দের পরীক্ষা ও অনুশীলনের অভিজ্ঞতা", "2. Student Exam & Practice Experience")}
            </h2>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {studentFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2 shadow-xs"
                >
                  <div className="inline-flex rounded-lg bg-amber-100 p-2 text-amber-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Security & Integrity */}
        <section className="space-y-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
              <Lock className="h-4 w-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-navy">
              {t("৩. নিরাপত্তা, Anti-Cheat ও গোপনীয়তা", "3. Security, Anti-Cheat & Privacy")}
            </h2>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {securityFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2 shadow-xs"
                >
                  <div className="inline-flex rounded-lg bg-emerald-100 p-2 text-emerald-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Analytics, Exports & Platform */}
        <section className="space-y-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex rounded-lg bg-purple-100 p-1.5 text-purple-700">
              <BarChart3 className="h-4 w-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-navy">
              {t("৪. Analytics, Export ও দ্বিভাষিক প্রযুক্তি", "4. Analytics, Exports & Bilingual Tech")}
            </h2>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {analyticsAndPlatform.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2 shadow-xs"
                >
                  <div className="inline-flex rounded-lg bg-purple-100 p-2 text-purple-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Developer Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Code2 className="h-4 w-4 text-navy" />
            <span>{t("ডেভেলপার পরিচিতি", "Developer")}</span>
          </div>
          <p className="text-base font-bold text-navy">Developed by Md. Inzamamul Lohani</p>
          <p className="text-xs sm:text-sm text-slate-600">IIT, University of Dhaka</p>
          <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-600">
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            <a
              href="mailto:hamimlohani@gmail.com"
              className="font-medium text-navy hover:underline"
            >
              hamimlohani@gmail.com
            </a>
          </p>
        </section>

        {/* Bottom Navigation Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-navy shrink-0" />
            <span>ProsnoPro • Online MCQ Exam Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="font-semibold text-navy hover:underline">
              {t("গোপনীয়তা নীতি", "Privacy Notice")}
            </Link>
            <Link
              href={ctx.userId ? "/" : "/signup"}
              className="inline-flex items-center gap-1 font-semibold text-navy hover:underline"
            >
              <span>{ctx.userId ? t("হোম পেজ", "Home") : t("শুরু করুন", "Get Started")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
