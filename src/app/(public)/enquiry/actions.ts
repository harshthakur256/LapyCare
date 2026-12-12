"use server";

import { headers } from "next/headers";
import { db, isDatabaseConfigured } from "@/db";
import { enquiries } from "@/db/schema";
import { enquiryFormSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendNewEnquiryAdminEmail } from "@/lib/email";

export type EnquiryActionResult =
  | { success: true }
  | { success: false; error: string };

export async function submitEnquiry(
  rawInput: unknown
): Promise<EnquiryActionResult> {
  const parsed = enquiryFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the highlighted fields and try again.",
    };
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return { success: false, error: "Submission rejected." };
  }

  if (!isDatabaseConfigured()) {
    return {
      success: false,
      error: "Service is not connected to a database yet. Please call or WhatsApp us.",
    };
  }

  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";
  const rl = await checkRateLimit(`enquiry:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.allowed) {
    return {
      success: false,
      error: "Too many enquiries from this connection. Please wait an hour or call us.",
    };
  }

  try {
    await db.insert(enquiries).values({
      name: data.name,
      phone: data.phone,
      type: data.type,
      budgetRange: data.budgetRange,
      useCase: data.useCase,
      preferredBrand: data.preferredBrand || null,
      ramStorageNeeds: data.ramStorageNeeds || null,
      notes: data.notes || null,
      status: "new",
    });

    await sendNewEnquiryAdminEmail({
      name: data.name,
      phone: data.phone,
      type: data.type,
      budgetRange: data.budgetRange,
      useCase: data.useCase,
      preferredBrand: data.preferredBrand || null,
      ramStorageNeeds: data.ramStorageNeeds || null,
      notes: data.notes || null,
    });

    return { success: true };
  } catch (err) {
    console.error("[submitEnquiry error]", err);
    return {
      success: false,
      error: "Could not submit your enquiry. Please try again or call us.",
    };
  }
}
