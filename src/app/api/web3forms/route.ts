import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const web3FormsPayloadSchema = z.object({
  role: z.enum(["Tenant", "Owner", "Admin"]).default("Tenant"),
  eventType: z.string().trim().min(1),
  senderName: z.string().trim().min(1),
  senderEmail: z.string().trim().email(),
  recipientEmail: z.string().trim().optional(),
  subject: z.string().trim().min(1),
  message: z.string().trim().min(1),
  metadata: z.record(z.string(), z.string()).optional(),
});

function pickAccessKey(role: "Tenant" | "Owner" | "Admin"): string {
  const roleKeys: Record<typeof role, string | undefined> = {
    Admin: process.env.WEB3FORMS_ADMIN_KEY || process.env.NEXT_PUBLIC_WEB3FORMS_ADMIN_KEY,
    Owner: process.env.WEB3FORMS_OWNER_KEY || process.env.NEXT_PUBLIC_WEB3FORMS_OWNER_KEY,
    Tenant: process.env.WEB3FORMS_TENANT_KEY || process.env.NEXT_PUBLIC_WEB3FORMS_TENANT_KEY,
  };

  return (
    roleKeys[role] ||
    process.env.WEB3FORMS_ACCESS_KEY ||
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ||
    ""
  ).trim();
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = web3FormsPayloadSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid notification payload",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const accessKey = pickAccessKey(data.role);

    if (!accessKey) {
      return NextResponse.json({
        success: true,
        sent: false,
        configured: false,
        message: "Appointment recorded (set WEB3FORMS_ACCESS_KEY to deliver Gmail notifications via Web3Forms).",
      });
    }

    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        from_name: "Huurbaken Appointments",
        subject: data.subject,
        name: data.senderName,
        email: data.senderEmail,
        replyto: data.senderEmail,
        role: data.role,
        event_type: data.eventType,
        recipient_email: data.recipientEmail || "Gmail Inbox",
        message: data.message,
        ...(data.metadata || {}),
      }),
    });

    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result?.success) {
      return NextResponse.json(
        {
          success: true,
          sent: false,
          configured: true,
          warning: result?.message || "Web3Forms delivery deferred",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      success: true,
      sent: true,
      configured: true,
      message: result?.message || "Email sent via Web3Forms",
    });
  } catch (error: unknown) {
    console.error("[Web3Forms API Error]", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to dispatch Web3Forms notification",
      },
      { status: 500 }
    );
  }
}
