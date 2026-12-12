"use server";

import { and, eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { customers, diagnosisReports, tickets } from "@/db/schema";
import { trackFormSchema } from "@/lib/validators";
import { formatIST } from "@/lib/utils";

export type TrackResult =
  | {
      found: true;
      jobCode: string;
      status: string;
      updatedAt: string;
      deviceLabel: string;
      reportToken: string | null;
    }
  | {
      found: false;
      error: string;
    };

export async function lookupTicketStatus(rawInput: unknown): Promise<TrackResult> {
  const parsed = trackFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      found: false,
      error: "We couldn't find a repair with these details",
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      found: false,
      error: "We couldn't find a repair with these details",
    };
  }

  try {
    const rows = await db
      .select({
        id: tickets.id,
        jobCode: tickets.jobCode,
        status: tickets.status,
        updatedAt: tickets.updatedAt,
        deviceType: tickets.deviceType,
        brand: tickets.brand,
        model: tickets.model,
      })
      .from(tickets)
      .innerJoin(customers, eq(tickets.customerId, customers.id))
      .where(
        and(
          eq(tickets.jobCode, parsed.data.jobCode),
          eq(customers.phone, parsed.data.phone)
        )
      )
      .limit(1);

    if (rows.length === 0) {
      return {
        found: false,
        error: "We couldn't find a repair with these details",
      };
    }

    const row = rows[0];
    const reportRows = await db
      .select({ publicToken: diagnosisReports.publicToken })
      .from(diagnosisReports)
      .where(eq(diagnosisReports.ticketId, row.id))
      .limit(1);

    const deviceLabel =
      [row.deviceType, row.brand, row.model].filter(Boolean).join(" ") ||
      "Laptop / Computer";

    return {
      found: true,
      jobCode: row.jobCode,
      status: row.status,
      updatedAt: formatIST(row.updatedAt),
      deviceLabel,
      reportToken: reportRows[0]?.publicToken ?? null,
    };
  } catch (err) {
    console.error("[lookupTicketStatus error]", err);
    return {
      found: false,
      error: "We couldn't find a repair with these details",
    };
  }
}
