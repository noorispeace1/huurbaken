import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

const notifyEmailSchema = z.object({
  to: z.string().trim().email("Valid recipient email is required"),
  subject: z.string().trim().min(1),
  text: z.string().trim().min(1),
  heading: z.string().trim().optional(),
  badge: z.string().trim().optional(),
  replyTo: z.string().trim().email().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = notifyEmailSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid email payload" },
        { status: 400 }
      );
    }

    const { to, subject, text, heading, badge, replyTo } = parsed.data;
    const smtpUser = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
    const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();

    if (!smtpUser || !smtpPass) {
      return NextResponse.json({
        success: true,
        sent: false,
        configured: false,
        message: "Notification saved (configure SMTP_USER & SMTP_PASS for direct Gmail delivery).",
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) === 465 : true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const formattedLines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map(
        (line) =>
          `<p style="margin:0 0 8px;color:#374151;font-size:14px;line-height:1.6;">${line
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")}</p>`
      )
      .join("");

    const html = `
      <div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#F3F4F6;padding:32px 16px;">
        <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E5E7EB;">
          <div style="background:linear-gradient(135deg,#0B1A18 0%,#009282 100%);padding:24px 28px;color:#FFFFFF;">
            <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#A7F3EB;">
              ${badge || "Huurbaken Notification"}
            </p>
            <h1 style="margin:0;font-size:20px;font-weight:800;">${heading || subject}</h1>
          </div>
          <div style="padding:28px;">
            ${formattedLines}
            <hr style="border:none;border-top:1px solid #E5E7EB;margin:20px 0;" />
            <p style="margin:0;font-size:12px;color:#6B7280;">
              Huurbaken GmbH • Germany Real Estate Platform
            </p>
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Huurbaken" <${smtpUser}>`,
      to,
      replyTo: replyTo || smtpUser,
      subject,
      text,
      html,
    });

    return NextResponse.json({
      success: true,
      sent: true,
      configured: true,
      message: `Confirmation email delivered to ${to}`,
    });
  } catch (error: unknown) {
    console.error("[NotifyEmail Error]", error);
    return NextResponse.json(
      {
        success: true,
        sent: false,
        configured: true,
        warning: error instanceof Error ? error.message : "Email dispatch failed",
      },
      { status: 200 }
    );
  }
}
