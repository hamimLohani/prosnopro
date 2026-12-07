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

  const origin = request.nextUrl.origin;
  const { data, error } = await admin.auth.admin.generateLink({
    type: "signup",
    email,
    password,
    options: {
      data: body.userMetadata ?? {},
      redirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
  }

  const otp = data.properties?.email_otp;
  const actionLink = data.properties?.action_link;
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
