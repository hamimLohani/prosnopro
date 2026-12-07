import { NextRequest, NextResponse } from "next/server";
import { isCustomMailerConfigured, sendAuthOtpEmail } from "@/lib/mail";
import { createAdminClient } from "@/lib/supabase/admin";

interface SignupPayload {
  email?: string;
  password?: string;
  userMetadata?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  const admin = createAdminClient();
  if (!admin || !isCustomMailerConfigured()) {
    return NextResponse.json({ ok: true, usedCustomMailer: false });
  }

  let body: SignupPayload;
  try {
    body = (await request.json()) as SignupPayload;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";
  if (!email || password.length < 8) {
    return NextResponse.json(
      { ok: false, message: "Valid email and password (min 8 chars) are required." },
      { status: 400 },
    );
  }

  const rawMeta = body.userMetadata && typeof body.userMetadata === "object" ? body.userMetadata : {};
  const sanitizedMetadata = {
    pending_role:
      rawMeta.pending_role === "teacher" || rawMeta.pending_role === "student"
        ? rawMeta.pending_role
        : null,
    pending_name: typeof rawMeta.pending_name === "string" ? rawMeta.pending_name.trim() : null,
    pending_teacher_code:
      typeof rawMeta.pending_teacher_code === "string" ? rawMeta.pending_teacher_code.trim() : null,
    pending_roll: typeof rawMeta.pending_roll === "string" ? rawMeta.pending_roll.trim() : null,
    pending_institution:
      typeof rawMeta.pending_institution === "string" ? rawMeta.pending_institution.trim() : null,
  };

  const origin = request.nextUrl.origin;
  const { data, error } = await admin.auth.admin.generateLink({
    type: "signup",
    email,
    password,
    options: {
      data: sanitizedMetadata,
      redirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
  }

  const otp = data.properties?.email_otp;
  const hashedToken = data.properties?.hashed_token;
  const actionLink = hashedToken
    ? `${origin}/auth/confirm?token_hash=${encodeURIComponent(hashedToken)}&type=signup`
    : data.properties?.action_link;
  if (!otp || !actionLink) {
    return NextResponse.json(
      { ok: false, message: "Could not generate verification OTP." },
      { status: 500 },
    );
  }

  try {
    await sendAuthOtpEmail({
      to: email,
      kind: "signup",
      otp,
      actionLink,
    });
  } catch (mailError) {
    return NextResponse.json(
      {
        ok: false,
        message:
          mailError instanceof Error ? mailError.message : "Failed to send verification email.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, usedCustomMailer: true });
}
