"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { diagnosisReports, tickets, ticketStatusHistory } from "@/db/schema";

export async function approveReportByToken(token: string): Promise<{
  success: boolean;
  alreadyApproved?: boolean;
  error?: string;
}> {
  if (!token || token.length < 32 || !isDatabaseConfigured()) {
    return { success: false, error: "Invalid report link." };
  }

  try {
    const rows = await db
      .select({
        report: diagnosisReports,
        ticket: tickets,
      })
      .from(diagnosisReports)
      .innerJoin(tickets, eq(diagnosisReports.ticketId, tickets.id))
      .where(eq(diagnosisReports.publicToken, token))
      .limit(1);

    if (rows.length === 0) {
      return { success: false, error: "Diagnosis report not found." };
    }

    const { report, ticket } = rows[0];

    if (
      ticket.quoteApprovedAt ||
      ["approved", "repairing", "ready", "delivered"].includes(ticket.status)
    ) {
      return { success: true, alreadyApproved: true };
    }

    if (ticket.status === "cancelled" || ticket.status === "declined") {
      return {
        success: false,
        error: "This ticket is no longer active. Please call or WhatsApp us.",
      };
    }

    const fromStatus = ticket.status;

    await db
      .update(tickets)
      .set({
        status: "approved",
        quoteApprovedAt: new Date(),
        approvalNote: "Approved by customer via diagnosis report link",
        quoteAmount: ticket.quoteAmount ?? report.estimatedCost,
        updatedAt: new Date(),
      })
      .where(eq(tickets.id, ticket.id));

    await db.insert(ticketStatusHistory).values({
      ticketId: ticket.id,
      fromStatus,
      toStatus: "approved",
      note: "Approved by customer via diagnosis report link",
      changedBy: null,
    });

    revalidatePath(`/report/${token}`);
    revalidatePath(`/admin/tickets/${ticket.id}`);
    revalidatePath("/admin/tickets");
    revalidatePath("/admin");

    return { success: true };
  } catch (err) {
    console.error("[approveReportByToken error]", err);
    return {
      success: false,
      error: "Could not record approval right now. Please try again or call us.",
    };
  }
}
