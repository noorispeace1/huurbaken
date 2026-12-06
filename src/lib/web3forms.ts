"use client";

export interface Web3FormsDispatchInput {
  role: "Tenant" | "Owner" | "Admin";
  eventType: string;
  senderName: string;
  senderEmail: string;
  recipientEmail?: string;
  subject: string;
  message: string;
  heading?: string;
  badge?: string;
  metadata?: Record<string, string>;
}

function getClientKey(role: "Tenant" | "Owner" | "Admin"): string {
  const specific =
    role === "Admin"
      ? process.env.NEXT_PUBLIC_WEB3FORMS_ADMIN_KEY
      : role === "Owner"
      ? process.env.NEXT_PUBLIC_WEB3FORMS_OWNER_KEY
      : process.env.NEXT_PUBLIC_WEB3FORMS_TENANT_KEY;

  return (specific || process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "").trim();
}

async function dispatchDirectSmtpEmail(input: Web3FormsDispatchInput): Promise<boolean> {
  const target = input.recipientEmail?.trim();
  if (!target || !target.includes("@")) return false;

  try {
    const res = await fetch("/api/notify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: target,
        subject: input.subject,
        text: input.message,
        heading: input.heading || input.subject,
        badge: input.badge || `Huurbaken ${input.role}`,
        replyTo: input.senderEmail.includes("@") ? input.senderEmail : undefined,
      }),
    });
    const json = await res.json().catch(() => ({}));
    return Boolean(json?.sent);
  } catch {
    return false;
  }
}

/**
 * Dispatches notifications via BOTH direct Gmail SMTP (to recipientEmail when SMTP_USER/PASS is set)
 * AND Web3Forms (to the configured Web3Forms Gmail inbox).
 */
export async function sendWeb3FormsNotification(
  input: Web3FormsDispatchInput
): Promise<{ sent: boolean; configured: boolean; smtpSent: boolean; message?: string }> {
  const smtpPromise = dispatchDirectSmtpEmail(input);

  let web3Result: { sent: boolean; configured: boolean; message?: string } = {
    sent: false,
    configured: false,
  };

  try {
    const clientKey = getClientKey(input.role);

    if (clientKey) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: clientKey,
          from_name: "Huurbaken Notifications",
          subject: input.subject,
          name: input.senderName,
          email: input.senderEmail,
          replyto: input.senderEmail,
          role: input.role,
          event_type: input.eventType,
          recipient_email: input.recipientEmail || "User Inbox",
          message: input.message,
          ...(input.metadata || {}),
        }),
      });
      const json = await res.json().catch(() => ({}));
      web3Result = {
        sent: Boolean(res.ok && json?.success),
        configured: true,
        message: json?.message,
      };
    } else {
      const fallbackRes = await fetch("/api/web3forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const fallbackJson = await fallbackRes.json().catch(() => ({}));
      web3Result = {
        sent: Boolean(fallbackJson?.sent),
        configured: Boolean(fallbackJson?.configured),
        message: fallbackJson?.message,
      };
    }
  } catch (err) {
    console.warn("[Web3Forms] Notification skipped:", err);
  }

  const smtpSent = await smtpPromise;
  return {
    sent: web3Result.sent || smtpSent,
    configured: web3Result.configured || smtpSent,
    smtpSent,
    message: web3Result.message,
  };
}
