import { format } from "date-fns";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Format a Date or ISO string in Asia/Kolkata (IST) timezone.
 */
export function formatIST(
  value: Date | string | null | undefined,
  pattern = "dd MMM yyyy, h:mm a"
): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";

  // Convert UTC Date to Asia/Kolkata wall-clock representation
  const istString = date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
  const istDate = new Date(istString);
  return format(istDate, pattern);
}

export function formatDateOnly(value: string | Date | null | undefined): string {
  if (!value) return "—";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return format(new Date(y, m - 1, d), "dd MMM yyyy");
  }
  return formatIST(value, "dd MMM yyyy");
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits.slice(-10);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const TICKET_STATUS_LABELS: Record<string, string> = {
  booked: "Booked",
  confirmed: "Confirmed",
  picked_up: "Picked Up",
  diagnosed: "Diagnosed",
  quote_sent: "Quote Sent",
  approved: "Approved",
  declined: "Declined",
  repairing: "Repairing",
  ready: "Ready for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PICKUP_SLOT_LABELS: Record<string, string> = {
  morning: "Morning (10 AM – 1 PM)",
  afternoon: "Afternoon (1 PM – 5 PM)",
  evening: "Evening (5 PM – 8 PM)",
};

export const ENQUIRY_TYPE_LABELS: Record<string, string> = {
  buy_laptop: "Buy a Second-Hand Laptop",
  rent_laptop: "Rent a Laptop",
  buy_parts: "Buy Laptop Parts",
  free_consultation: "Free Call Consultation",
};

export const CONSULTATION_TOPIC_LABELS: Record<string, string> = {
  repair_advice: "My laptop has a problem (repair advice)",
  buy_advice: "I want to buy a laptop",
  rent_advice: "I want to rent a laptop",
  parts_advice: "I need a part or upgrade",
  other: "Something else",
};

export const PREFERRED_CALL_TIME_LABELS: Record<string, string> = {
  asap: "As soon as possible",
  morning: "Morning (10 AM – 1 PM)",
  afternoon: "Afternoon (1 PM – 5 PM)",
  evening: "Evening (5 PM – 8 PM)",
};

export const USE_CASE_LABELS: Record<string, string> = {
  study: "Study",
  coding: "Coding",
  gaming: "Gaming",
  office: "Office",
  other: "Other",
};
