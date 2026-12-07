import { NextRequest, NextResponse } from "next/server";
import { isCustomMailerConfigured, sendAuthOtpEmail } from "@/lib/mail";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const admin = createAdminClient();
  if (!admin || !isCustomMailerConfigured()) {
    return NextResponse.json({ ok: true, usedCustomMailer: false });
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const email = body.email?.trim() ?? "";
  if (!email) {
    return NextResponse.json({ ok: false, message: "Email is required." }, { status: 400 });
  }

  const origin = request.nextUrl.origin;
  const { data, error } = await admin.auth.admin.generateLink({
    type: "recovery",
    email,
    options: {
      redirectTo: `${origin}/auth/confirm?next=/update-password`,
    },
  });

  if (error) {
    // Return success silently if user does not exist to prevent email enumeration.
    const isNotFound =
      error.message.toLowerCase().includes("not found") || error.status === 404;
    if (isNotFound) {
      return NextResponse.json({ ok: true, usedCustomMailer: true });
    }
    return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
  }

  const hashedToken = data.properties?.hashed_token;
  const actionLink = hashedToken
    ? `${origin}/auth/confirm?token_hash=${encodeURIComponent(hashedToken)}&type=recovery&next=${encodeURIComponent("/update-password")}`
    : data.properties?.action_link;
  if (!actionLink) {
    return NextResponse.json(
      { ok: false, message: "Could not generate password reset link." },
      { status: 500 },
    );
  }

  try {
    await sendAuthOtpEmail({
      to: email,
      kind: "recovery",
      actionLink,
    });
  } catch (mailError) {
    return NextResponse.json(
      {
        ok: false,
        message:
          mailError instanceof Error ? mailError.message : "Failed to send password reset email.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, usedCustomMailer: true });
}
