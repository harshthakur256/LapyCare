"use server";

import { headers } from "next/headers";
import { db, isDatabaseConfigured } from "@/db";
import { enquiries } from "@/db/schema";
import { consultationFormSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendNewConsultationAdminEmail } from "@/lib/email";

export type ConsultationActionResult =
  | { success: true; name: string }
  | { success: false; error: string };

const TOPIC_TO_USE_CASE = {
  repair_advice: "other",
  buy_advice: "office",
  rent_advice: "office",
  parts_advice: "other",
  other: "other",
} as const;

export async function submitConsultation(
  rawInput: unknown
): Promise<ConsultationActionResult> {
  const parsed = consultationFormSchema.safeParse(rawInput);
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
  const rl = await checkRateLimit(`consultation:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.allowed) {
    return {
      success: false,
      error: "Too many requests from this connection. Please wait an hour or call us directly.",
    };
  }

  try {
    await db.insert(enquiries).values({
      name: data.name,
      phone: data.phone,
      type: "free_consultation",
      budgetRange: "Not sure",
      useCase: TOPIC_TO_USE_CASE[data.topic],
      consultationTopic: data.topic,
      preferredCallTime: data.preferredCallTime,
      notes: data.note || null,
      status: "new",
    });

    await sendNewConsultationAdminEmail({
      name: data.name,
      phone: data.phone,
      topic: data.topic,
      preferredCallTime: data.preferredCallTime,
      note: data.note || null,
    });

    return { success: true, name: data.name };
  } catch (err) {
    console.error("[submitConsultation error]", err);
    return {
      success: false,
      error: "Could not submit your request. Please try again or call us.",
    };
  }
}
