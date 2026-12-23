export type EnquiryNotificationKind =
  | "lead"
  | "support"
  | "partner"
  | "calendly"
  | "career";

export interface EnquiryAlertPayload {
  kind: EnquiryNotificationKind;
  title: string;
  senderName: string;
  senderEmail: string;
  company?: string;
  referenceCode?: string;
  summary: string;
  details?: Record<string, string>;
}

export interface AlertChannelConfigStatus {
  emailConfigured: boolean;
  webhookConfigured: boolean;
  recipientPreview: string;
}

const KIND_LABELS: Record<EnquiryNotificationKind, string> = {
  lead: "Service Enquiry",
  support: "Support Ticket",
  partner: "Partnership Request",
  calendly: "Calendly Strategy Call",
  career: "Career Application",
};

/** Support and career alerts have their own inboxes and fall back to the general enquiry inbox. */
function parseRecipients(kind?: EnquiryNotificationKind): string[] {
  const dedicated =
    kind === "support"
      ? process.env.SUPPORT_NOTIFY_EMAIL
      : kind === "career"
        ? process.env.CAREERS_NOTIFY_EMAIL
        : undefined;
  const raw =
    dedicated?.trim() ||
    process.env.ENQUIRY_NOTIFY_EMAIL ||
    process.env.ADMIN_ALERT_EMAIL ||
    "";
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.includes("@"));
}

export function getAlertChannelConfigStatus(): AlertChannelConfigStatus {
  const recipients = [
    ...new Set([...parseRecipients(), ...parseRecipients("support"), ...parseRecipients("career")]),
  ];
  const hasResendKey = Boolean(process.env.RESEND_API_KEY?.trim());
  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim();

  return {
    emailConfigured: hasResendKey && recipients.length > 0,
    webhookConfigured: Boolean(webhookUrl),
    recipientPreview: recipients.length > 0 ? recipients.join(", ") : "",
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildAlertEmailHtml(payload: EnquiryAlertPayload): string {
  const label = KIND_LABELS[payload.kind];
  const rows = Object.entries(payload.details ?? {})
    .filter(([, val]) => Boolean(val))
    .map(
      ([k, val]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-size:13px;font-weight:600;white-space:nowrap;">${escapeHtml(k)}</td><td style="padding:6px 0;color:#0f1923;font-size:13px;">${escapeHtml(val)}</td></tr>`
    )
    .join("");

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://www.saasnova.ai";

  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;color:#0f1923;">
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;">
        <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">
          ${escapeHtml(label)}
        </div>
        <h2 style="margin:12px 0 4px;font-size:18px;color:#0f1923;">${escapeHtml(payload.title)}</h2>
        <p style="margin:0 0 16px;font-size:13px;color:#475569;">
          Submitted by <strong>${escapeHtml(payload.senderName)}</strong> (${escapeHtml(payload.senderEmail)})${payload.company ? ` · ${escapeHtml(payload.company)}` : ""}
        </p>

        <div style="background:#f8fafc;border-left:3px solid #008BF8;padding:12px 14px;border-radius:6px;font-size:13px;color:#1e293b;line-height:1.5;margin-bottom:16px;white-space:pre-wrap;">
${escapeHtml(payload.summary)}
        </div>

        ${rows ? `<table style="width:100%;border-collapse:collapse;margin-bottom:18px;">${rows}</table>` : ""}

        <a href="${escapeHtml(`${siteUrl}/admin`)}" style="display:inline-block;background:#008BF8;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;">
          Open in Admin Dashboard &rarr;
        </a>
      </div>
    </div>
  `;
}

/**
 * Provisioned email + webhook notification dispatcher for new website enquiries
 * and career applications. Never throws to public form callers.
 */
export async function dispatchEnquiryNotification(
  payload: EnquiryAlertPayload
): Promise<{ delivered: boolean; channel: "resend" | "webhook" | "provisioned" }> {
  const recipients = parseRecipients(payload.kind);
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim();
  const kindLabel = KIND_LABELS[payload.kind];

  try {
    if (resendApiKey && recipients.length > 0) {
      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() ||
        "SaaSNova Alerts <alerts@saasnova.ai>";

      const subject = `[SaaSNova ${kindLabel}] ${payload.title}${payload.company ? ` · ${payload.company}` : ""}`;
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: recipients,
          reply_to: payload.senderEmail,
          subject,
          html: buildAlertEmailHtml(payload),
        }),
      });

      if (res.ok) {
        return { delivered: true, channel: "resend" };
      }
      console.warn(
        "Resend alert request failed:",
        res.status,
        await res.text().catch(() => "")
      );
    }

    if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: `enquiry.${payload.kind}`,
          label: kindLabel,
          ...payload,
          timestamp: new Date().toISOString(),
        }),
      });
      if (res.ok) {
        return { delivered: true, channel: "webhook" };
      }
    }

    // In-app inbox notification is already live; external email delivery awaits RESEND_API_KEY + ENQUIRY_NOTIFY_EMAIL.
    return { delivered: false, channel: "provisioned" };
  } catch (error) {
    console.warn("Notification dispatch skipped:", error);
    return { delivered: false, channel: "provisioned" };
  }
}

/** Sends an admin password-reset code. Returns false when email delivery is not configured or fails. */
export async function sendPasswordResetEmail(to: string, code: string): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (!resendApiKey) return false;

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || "SaaSNova Alerts <alerts@saasnova.ai>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [to],
        subject: "Your SaaSNova admin password reset code",
        html: `<p>Use this code to reset your SaaSNova admin password:</p><p style="font-size:20px;font-weight:700;letter-spacing:2px">${code}</p><p>The code expires in 30 minutes. If you did not request it, you can ignore this email.</p>`,
      }),
    });
    if (!res.ok) console.warn("Resend password reset email failed:", res.status);
    return res.ok;
  } catch (error) {
    console.warn("Resend password reset email error:", error);
    return false;
  }
}
