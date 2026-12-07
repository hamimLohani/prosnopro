import { Navbar } from "@/components/navbar";
import { ResetPasswordForm } from "@/components/reset-password-form";

interface ResetPasswordPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-10">
        <ResetPasswordForm mode="request" initialError={params.error ?? null} />
      </main>
    </div>
  );
}
