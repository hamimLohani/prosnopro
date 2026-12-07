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

  const email = body.email?.trim().toLowerCase() ?? "";
  if (!email) {
    return NextResponse.json({ ok: false, message: "Email is required." }, { status: 400 });
  }

  // Only send verification OTP if the user already exists and is still unconfirmed.
  const { data: listData, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listError) {
    return NextResponse.json({ ok: false, message: listError.message }, { status: 500 });
  }

  const targetUser = listData.users.find((u) => u.email?.toLowerCase() === email);
  if (!targetUser || targetUser.email_confirmed_at) {
    // Return success without sending or creating a user to prevent email enumeration.
    return NextResponse.json({ ok: true, usedCustomMailer: true });
  }

  const origin = request.nextUrl.origin;
  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: {
      redirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error || !data.properties?.email_otp || !data.properties?.action_link) {
    return NextResponse.json(
      { ok: false, message: error?.message ?? "Could not generate verification OTP." },
      { status: 500 },
    );
  }

  try {
    await sendAuthOtpEmail({
      to: email,
      kind: "signup",
      otp: data.properties.email_otp,
      actionLink: data.properties.action_link,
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
