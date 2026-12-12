import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import {
  escapeHtml,
  formatDateOnly,
  formatINR,
  PICKUP_SLOT_LABELS,
  ENQUIRY_TYPE_LABELS,
  USE_CASE_LABELS,
  CONSULTATION_TOPIC_LABELS,
  PREFERRED_CALL_TIME_LABELS,
} from "./utils";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.trim() === "") return null;
  return new Resend(apiKey);
}

function getEmailFrom(): string {
  return process.env.EMAIL_FROM?.trim() || `${siteConfig.name} <${siteConfig.email}>`;
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F9FAFB;font-family:Inter,Arial,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:20px 24px;border-bottom:1px solid #FFEDD5;background:#FFF7ED;">
              <span style="font-size:20px;font-weight:700;color:#111827;">Lapy<span style="color:#EA580C;">Care</span></span>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#111827;">${escapeHtml(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;border-top:1px solid #E5E7EB;background:#F9FAFB;font-size:12px;color:#6B7280;">
              ${escapeHtml(siteConfig.name)} &bull; Serving ${escapeHtml(siteConfig.serviceAreas.join(", "))} &bull; <a href="${escapeHtml(siteConfig.url)}" style="color:#C2410C;text-decoration:none;">${escapeHtml(siteConfig.url)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEmailSafe(params: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<boolean> {
  try {
    const resend = getResendClient();
    if (!resend) {
      console.log("[Email Fallback - RESEND_API_KEY not set]", {
        to: params.to,
        subject: params.subject,
      });
      return false;
    }

    const { error } = await resend.emails.send({
      from: getEmailFrom(),
      to: params.to,
      subject: params.subject,
      html: params.html,
    });

    if (error) {
      console.error("[Email Send Error]", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[Email Exception]", err);
    return false;
  }
}

export async function sendBookingReceivedCustomerEmail(params: {
  to: string;
  customerName: string;
  jobCode: string;
}) {
  const trackUrl = `${siteConfig.url}/track`;
  const html = wrapEmailLayout(
    "Pickup booking received",
    `<p style="margin:0 0 12px;color:#4B5563;font-size:15px;line-height:1.6;">Hi ${escapeHtml(params.customerName)},</p>
     <p style="margin:0 0 16px;color:#4B5563;font-size:15px;line-height:1.6;">We have received your laptop repair pickup request. No advance payment is needed.</p>
     <div style="background:#FFF7ED;border:1px solid #FFEDD5;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
       <div style="font-size:12px;color:#C2410C;font-weight:600;text-transform:uppercase;">Your Job ID</div>
       <div style="font-size:22px;font-weight:700;color:#111827;letter-spacing:0.5px;">${escapeHtml(params.jobCode)}</div>
     </div>
     <p style="margin:0 0 12px;color:#4B5563;font-size:14px;line-height:1.6;"><strong>What happens next:</strong></p>
     <ol style="margin:0 0 16px;padding-left:20px;color:#4B5563;font-size:14px;line-height:1.7;">
       <li>We will call you shortly to confirm your pickup time slot.</li>
       <li>Your laptop is diagnosed at our workshop and you receive a written diagnosis report + quote.</li>
       <li>Work starts only after your approval, and you pay on delivery (Cash or UPI).</li>
     </ol>
     <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#EA580C;color:#FFFFFF;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">Track Your Repair</a>`
  );

  return sendEmailSafe({
    to: params.to,
    subject: `LapyCare Pickup Booked (${params.jobCode})`,
    html,
  });
}

export async function sendNewBookingAdminEmail(params: {
  jobCode: string;
  customerName: string;
  phone: string;
  address: string;
  pincode?: string | null;
  ticketId: string;
}) {
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL?.trim();
  if (!adminEmail) {
    console.log("[Email Fallback - ADMIN_NOTIFY_EMAIL not set] New booking:", params.jobCode);
    return false;
  }

  const adminUrl = `${siteConfig.url}/admin/tickets/${params.ticketId}`;
  const html = wrapEmailLayout(
    `New Pickup Booking: ${params.jobCode}`,
    `<p style="margin:0 0 12px;color:#4B5563;font-size:14px;">A new pickup booking has been submitted:</p>
     <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:14px;color:#111827;border-collapse:collapse;">
       <tr><td style="color:#6B7280;width:110px;">Job ID</td><td><strong>${escapeHtml(params.jobCode)}</strong></td></tr>
       <tr><td style="color:#6B7280;">Customer</td><td>${escapeHtml(params.customerName)}</td></tr>
       <tr><td style="color:#6B7280;">Phone</td><td>${escapeHtml(params.phone)}</td></tr>
       <tr><td style="color:#6B7280;">Address</td><td>${escapeHtml(params.address)}</td></tr>
       <tr><td style="color:#6B7280;">Pincode</td><td>${escapeHtml(params.pincode || "Not provided")}</td></tr>
     </table>
     <div style="margin-top:16px;">
       <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#EA580C;color:#FFFFFF;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">Open Ticket in Admin</a>
     </div>`
  );

  return sendEmailSafe({
    to: adminEmail,
    subject: `New Pickup Booking: ${params.jobCode} (${params.customerName})`,
    html,
  });
}

export async function sendPickupConfirmedEmail(params: {
  to: string;
  customerName: string;
  jobCode: string;
  date: string;
  slot?: string | null;
}) {
  const slotLabel = params.slot ? PICKUP_SLOT_LABELS[params.slot] ?? params.slot : "Scheduled slot";
  const html = wrapEmailLayout(
    "Pickup Confirmed",
    `<p style="margin:0 0 12px;color:#4B5563;font-size:15px;">Hi ${escapeHtml(params.customerName)},</p>
     <p style="margin:0 0 16px;color:#4B5563;font-size:15px;">Your laptop pickup for <strong>${escapeHtml(params.jobCode)}</strong> is confirmed.</p>
     <div style="background:#FFF7ED;border:1px solid #FFEDD5;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
       <div style="font-size:14px;color:#111827;"><strong>Date:</strong> ${escapeHtml(formatDateOnly(params.date))}</div>
       <div style="font-size:14px;color:#111827;margin-top:4px;"><strong>Slot:</strong> ${escapeHtml(slotLabel)}</div>
     </div>
     <p style="margin:0;color:#4B5563;font-size:14px;">Please back up any important files if possible before pickup. Our technician will call you before arriving.</p>`
  );

  return sendEmailSafe({
    to: params.to,
    subject: `Pickup Confirmed for ${params.jobCode}`,
    html,
  });
}

export async function sendDiagnosisReportEmail(params: {
  to: string;
  customerName: string;
  jobCode: string;
  reportUrl: string;
  estimatedCost: number;
}) {
  const html = wrapEmailLayout(
    "Diagnosis Report Ready",
    `<p style="margin:0 0 12px;color:#4B5563;font-size:15px;">Hi ${escapeHtml(params.customerName)},</p>
     <p style="margin:0 0 16px;color:#4B5563;font-size:15px;">We have completed the inspection for your device (<strong>${escapeHtml(params.jobCode)}</strong>).</p>
     <div style="background:#FFF7ED;border:1px solid #FFEDD5;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
       <div style="font-size:12px;color:#C2410C;font-weight:600;">ESTIMATED REPAIR COST</div>
       <div style="font-size:22px;font-weight:700;color:#111827;">${escapeHtml(formatINR(params.estimatedCost))}</div>
     </div>
     <p style="margin:0 0 16px;color:#4B5563;font-size:14px;">View the full findings and recommended work using the private link below. No repair work begins until you approve.</p>
     <a href="${escapeHtml(params.reportUrl)}" style="display:inline-block;background:#EA580C;color:#FFFFFF;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">View Diagnosis Report</a>`
  );

  return sendEmailSafe({
    to: params.to,
    subject: `Diagnosis Report Ready (${params.jobCode})`,
    html,
  });
}

export async function sendRepairReadyEmail(params: {
  to: string;
  customerName: string;
  jobCode: string;
  finalAmount?: number | null;
}) {
  const amountLine = params.finalAmount
    ? `<p style="margin:0 0 16px;color:#111827;font-size:15px;"><strong>Payable on delivery (Cash or UPI):</strong> ${escapeHtml(formatINR(params.finalAmount))}</p>`
    : "";

  const html = wrapEmailLayout(
    "Your Laptop is Ready for Delivery",
    `<p style="margin:0 0 12px;color:#4B5563;font-size:15px;">Hi ${escapeHtml(params.customerName)},</p>
     <p style="margin:0 0 12px;color:#4B5563;font-size:15px;">Your repair for <strong>${escapeHtml(params.jobCode)}</strong> is complete and tested.</p>
     ${amountLine}
     <p style="margin:0;color:#4B5563;font-size:14px;">We will call you shortly to coordinate the delivery time.</p>`
  );

  return sendEmailSafe({
    to: params.to,
    subject: `Repair Complete — Ready for Delivery (${params.jobCode})`,
    html,
  });
}

export async function sendNewEnquiryAdminEmail(params: {
  name: string;
  phone: string;
  type: string;
  budgetRange: string;
  useCase: string;
  preferredBrand?: string | null;
  ramStorageNeeds?: string | null;
  notes?: string | null;
}) {
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL?.trim();
  if (!adminEmail) {
    console.log("[Email Fallback - ADMIN_NOTIFY_EMAIL not set] New enquiry from:", params.name);
    return false;
  }

  const adminUrl = `${siteConfig.url}/admin/enquiries`;
  const html = wrapEmailLayout(
    `New Enquiry: ${ENQUIRY_TYPE_LABELS[params.type] ?? params.type}`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:14px;color:#111827;border-collapse:collapse;">
       <tr><td style="color:#6B7280;width:130px;">Name</td><td>${escapeHtml(params.name)}</td></tr>
       <tr><td style="color:#6B7280;">Phone</td><td>${escapeHtml(params.phone)}</td></tr>
       <tr><td style="color:#6B7280;">Type</td><td>${escapeHtml(ENQUIRY_TYPE_LABELS[params.type] ?? params.type)}</td></tr>
       <tr><td style="color:#6B7280;">Budget</td><td>${escapeHtml(params.budgetRange)}</td></tr>
       <tr><td style="color:#6B7280;">Use Case</td><td>${escapeHtml(USE_CASE_LABELS[params.useCase] ?? params.useCase)}</td></tr>
       <tr><td style="color:#6B7280;">Preferred Brand</td><td>${escapeHtml(params.preferredBrand || "—")}</td></tr>
       <tr><td style="color:#6B7280;">RAM / Storage</td><td>${escapeHtml(params.ramStorageNeeds || "—")}</td></tr>
       <tr><td style="color:#6B7280;">Notes</td><td>${escapeHtml(params.notes || "—")}</td></tr>
     </table>
     <div style="margin-top:16px;">
       <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#EA580C;color:#FFFFFF;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">View in Enquiries Inbox</a>
     </div>`
  );

  return sendEmailSafe({
    to: adminEmail,
    subject: `New ${ENQUIRY_TYPE_LABELS[params.type] ?? params.type} Enquiry (${params.name})`,
    html,
  });
}

export async function sendNewConsultationAdminEmail(params: {
  name: string;
  phone: string;
  topic: string;
  preferredCallTime: string;
  note?: string | null;
}) {
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL?.trim();
  const topicLabel = CONSULTATION_TOPIC_LABELS[params.topic] ?? params.topic;
  const timeLabel =
    PREFERRED_CALL_TIME_LABELS[params.preferredCallTime] ?? params.preferredCallTime;

  if (!adminEmail) {
    console.log(
      "[Email Fallback - ADMIN_NOTIFY_EMAIL not set] New free consultation request:",
      { name: params.name, phone: params.phone, topicLabel, timeLabel }
    );
    return false;
  }

  const adminUrl = `${siteConfig.url}/admin/enquiries?type=free_consultation`;
  const html = wrapEmailLayout(
    `Free Consultation Request: ${topicLabel}`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:14px;color:#111827;border-collapse:collapse;">
       <tr><td style="color:#6B7280;width:130px;">Name</td><td><strong>${escapeHtml(params.name)}</strong></td></tr>
       <tr><td style="color:#6B7280;">Phone</td><td><a href="tel:+91${escapeHtml(params.phone)}" style="color:#EA580C;font-weight:700;text-decoration:none;">+91 ${escapeHtml(params.phone)}</a></td></tr>
       <tr><td style="color:#6B7280;">Topic</td><td>${escapeHtml(topicLabel)}</td></tr>
       <tr><td style="color:#6B7280;">Preferred Time</td><td>${escapeHtml(timeLabel)}</td></tr>
       <tr><td style="color:#6B7280;">Note</td><td>${escapeHtml(params.note || "—")}</td></tr>
     </table>
     <div style="margin-top:16px;display:flex;gap:10px;">
       <a href="tel:+91${escapeHtml(params.phone)}" style="display:inline-block;background:#EA580C;color:#FFFFFF;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">Call ${escapeHtml(params.name)}</a>
       <a href="${escapeHtml(adminUrl)}" style="display:inline-block;border:1px solid #E5E7EB;color:#111827;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:10px;font-size:14px;">Open Inbox</a>
     </div>`
  );

  return sendEmailSafe({
    to: adminEmail,
    subject: `New free consultation request: ${topicLabel}`,
    html,
  });
}
