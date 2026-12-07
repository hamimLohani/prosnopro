import nodemailer from "nodemailer";

export type AuthMailKind = "signup" | "recovery";

function getGmailCredentials() {
  const user = process.env.GMAIL_USER?.trim() ?? "";
  const pass = (process.env.GMAIL_APP_PASSWORD?.trim() ?? "").replace(/\s+/g, "");
  return { user, pass };
}

export function isCustomMailerConfigured(): boolean {
  const { user, pass } = getGmailCredentials();
  return Boolean(user && pass);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildAuthEmailHtml(params: {
  kind: AuthMailKind;
  otp?: string;
  actionLink: string;
}): string {
  const isSignup = params.kind === "signup";
  const subtitle = isSignup ? "Online MCQ Exam Platform" : "Account Security";
  const heading = isSignup ? "Verify your email address" : "Reset your password";
  const intro = isSignup
    ? "Welcome to ProsnoPro! Enter this 6-digit verification code on the verification page to activate your account:"
    : "We received a request to reset your ProsnoPro password. Click the button below to set a new password:";
  const otpLabel = "Verification Code";
  const ctaLabel = isSignup ? "Or Verify via Link" : "Reset Password";
  const disclaimer = isSignup
    ? "If you didn’t create a ProsnoPro account, you can safely ignore this email."
    : "If you didn’t request a password reset, you can safely ignore this email—your password will remain unchanged.";
  const footerNote = "© ProsnoPro • Secure Online MCQ Platform";

  const safeOtp = params.otp ? escapeHtml(params.otp) : "";
  const safeLink = escapeHtml(params.actionLink);
  const otpBlock =
    isSignup && safeOtp
      ? `<div style="margin:0 0 22px;padding:18px;background-color:#f8fafc;border:1px dashed #94a3b8;border-radius:12px;text-align:center;">
                <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;margin-bottom:6px;">
                  ${otpLabel}
                </div>
                <div style="font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:800;letter-spacing:0.35em;color:#1e3a5f;padding-left:0.35em;">
                  ${safeOtp}
                </div>
              </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#1e3a5f;padding:24px 28px;text-align:center;">
              <div style="font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#ffffff;">
                ProsnoPro <span style="font-weight:500;opacity:0.85;">প্রশ্নপ্রো</span>
              </div>
              <div style="margin-top:4px;font-size:12px;color:#cbd5e1;">
                ${subtitle}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 10px;font-size:20px;font-weight:700;color:#1e3a5f;">
                ${heading}
              </h1>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
                ${intro}
              </p>
              ${otpBlock}
              <div style="text-align:center;margin:0 0 22px;">
                <a href="${safeLink}" style="display:inline-block;background-color:#1e3a5f;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:10px;">
                  ${ctaLabel}
                </a>
              </div>
              <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
                ${disclaimer}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;font-size:12px;color:#94a3b8;">
              ${footerNote}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendAuthOtpEmail(params: {
  to: string;
  kind: AuthMailKind;
  otp?: string;
  actionLink: string;
}): Promise<void> {
  const { user, pass } = getGmailCredentials();
  if (!user || !pass) {
    throw new Error("Gmail SMTP credentials are not configured.");
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  const subject =
    params.kind === "signup"
      ? `Your ProsnoPro Verification Code: ${params.otp ?? ""}`
      : "Reset Your ProsnoPro Password";

  await transporter.sendMail({
    from: `"ProsnoPro" <${user}>`,
    to: params.to,
    subject,
    html: buildAuthEmailHtml({
      kind: params.kind,
      otp: params.otp,
      actionLink: params.actionLink,
    }),
  });
}
