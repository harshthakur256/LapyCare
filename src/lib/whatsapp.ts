import { siteConfig } from "@/config/site";
import { normalizeIndianPhone, PICKUP_SLOT_LABELS, formatDateOnly } from "./utils";

/**
 * Normalizes an Indian phone number to 91XXXXXXXXXX for wa.me links.
 */
export function toWhatsAppNumber(phone: string): string {
  const tenDigit = normalizeIndianPhone(phone);
  if (tenDigit.length === 10) {
    return `91${tenDigit}`;
  }
  return phone.replace(/\D/g, "");
}

export function buildWhatsAppLink(phone: string, message?: string): string {
  const num = toWhatsAppNumber(phone);
  if (!message) return `https://wa.me/${num}`;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function buildBusinessWhatsAppLink(message?: string): string {
  const num = siteConfig.whatsapp.replace(/\D/g, "");
  if (!message) return `https://wa.me/${num}`;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export const whatsappTemplates = {
  pickupConfirmed: (params: {
    customerName: string;
    jobCode: string;
    date?: string | null;
    slot?: string | null;
  }) => {
    const dateStr = params.date ? formatDateOnly(params.date) : "the scheduled date";
    const slotStr = params.slot ? PICKUP_SLOT_LABELS[params.slot] ?? params.slot : "your preferred slot";
    return `Hi ${params.customerName}, your LapyCare laptop pickup (${params.jobCode}) is confirmed for ${dateStr} during ${slotStr}. Our technician will call you before arriving.`;
  },

  reportReady: (params: {
    customerName: string;
    jobCode: string;
    reportUrl: string;
    estimatedCost?: number;
  }) => {
    const costLine = params.estimatedCost
      ? ` Estimated repair cost: Rs. ${params.estimatedCost.toLocaleString("en-IN")}.`
      : "";
    return `Hi ${params.customerName}, we have completed the diagnosis for your laptop (${params.jobCode}).${costLine} View your detailed diagnosis report here: ${params.reportUrl} — Please reply or call us to approve so we can start the repair.`;
  },

  repairCompleted: (params: { customerName: string; jobCode: string; finalAmount?: number | null }) => {
    const amt = params.finalAmount
      ? ` Total payable on delivery (Cash/UPI): Rs. ${params.finalAmount.toLocaleString("en-IN")}.`
      : "";
    return `Hi ${params.customerName}, great news! Your laptop repair (${params.jobCode}) is complete and tested.${amt} We will coordinate delivery shortly.`;
  },

  deliveryToday: (params: { customerName: string; jobCode: string; finalAmount?: number | null }) => {
    const amt = params.finalAmount
      ? ` Amount on delivery: Rs. ${params.finalAmount.toLocaleString("en-IN")} (Cash or UPI).`
      : "";
    return `Hi ${params.customerName}, your repaired laptop (${params.jobCode}) is scheduled for delivery today.${amt} We will call you before heading out.`;
  },

  consultationCallback: (params: { customerName: string }) =>
    `Hi ${params.customerName}, this is LapyCare. Thanks for requesting a free consultation. Is now a good time to talk?`,
};
