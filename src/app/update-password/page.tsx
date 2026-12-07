import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { SetupBanner } from "@/components/setup-banner";
import { getCurrentUserContext } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function UpdatePasswordPage() {
  const ctx = await getCurrentUserContext();

  if (!ctx.configured) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-10">
          <SetupBanner />
        </main>
      </div>
    );
  }

  if (!ctx.userId) {
    redirect("/reset-password?error=session_expired");
  }

  if (!ctx.emailVerified) {
    const qs = ctx.email ? `?email=${encodeURIComponent(ctx.email)}` : "";
    redirect(`/verify-email${qs}`);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar ctx={ctx} />
      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-10">
        <ResetPasswordForm mode="update" />
      </main>
    </div>
  );
}
