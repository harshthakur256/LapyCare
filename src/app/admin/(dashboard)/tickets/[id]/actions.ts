"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  callLogs,
  customers,
  diagnosisReports,
  tickets,
  ticketStatusHistory,
  type PartUsed,
} from "@/db/schema";
import { assertAdminSession } from "@/lib/auth";
import { diagnosisReportSchema, ticketStatusValues } from "@/lib/validators";
import {
  sendDiagnosisReportEmail,
  sendPickupConfirmedEmail,
  sendRepairReadyEmail,
} from "@/lib/email";
import { siteConfig } from "@/config/site";

export async function updateTicketDetails(
  ticketId: string,
  payload: {
    address?: string;
    area?: string;
    scheduledPickupDate?: string;
    pickupSlot?: "morning" | "afternoon" | "evening" | "";
    deviceType?: string;
    brand?: string;
    model?: string;
    serialNumber?: string;
    reportedIssue?: string;
    pickupConditionNotes?: string;
    accessoriesReceived?: string;
    pickupPhotos?: string[];
    diagnosisNotes?: string;
    partsUsed?: PartUsed[];
    quoteAmount?: number | null;
    finalAmount?: number | null;
    paymentMethod?: "cash" | "upi" | "";
    deliveredAt?: string;
  }
) {
  await assertAdminSession();

  const parts = Array.isArray(payload.partsUsed) ? payload.partsUsed : [];
  const partsCostTotal = parts.reduce(
    (sum, p) => sum + (Number.isFinite(p.cost) ? Math.max(0, Math.round(p.cost)) : 0),
    0
  );

  await db
    .update(tickets)
    .set({
      ...(payload.address !== undefined ? { address: payload.address.trim() || null } : {}),
      area: payload.area?.trim() || null,
      scheduledPickupDate: payload.scheduledPickupDate || null,
      pickupSlot: payload.pickupSlot ? payload.pickupSlot : null,
      deviceType: payload.deviceType?.trim() || null,
      brand: payload.brand?.trim() || null,
      model: payload.model?.trim() || null,
      serialNumber: payload.serialNumber?.trim() || null,
      reportedIssue: payload.reportedIssue?.trim() || null,
      pickupConditionNotes: payload.pickupConditionNotes?.trim() || null,
      accessoriesReceived: payload.accessoriesReceived?.trim() || null,
      pickupPhotos: Array.isArray(payload.pickupPhotos) ? payload.pickupPhotos : [],
      diagnosisNotes: payload.diagnosisNotes?.trim() || null,
      partsUsed: parts,
      partsCostTotal,
      quoteAmount:
        payload.quoteAmount !== undefined && payload.quoteAmount !== null
          ? Math.round(payload.quoteAmount)
          : null,
      finalAmount:
        payload.finalAmount !== undefined && payload.finalAmount !== null
          ? Math.round(payload.finalAmount)
          : null,
      paymentMethod: payload.paymentMethod ? payload.paymentMethod : null,
      deliveredAt: payload.deliveredAt ? new Date(payload.deliveredAt) : null,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId));

  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath("/admin/tickets");
  revalidatePath("/admin/scheduler");
  revalidatePath("/admin");
  return { success: true };
}

export async function changeTicketStatus(
  ticketId: string,
  toStatus: string,
  note?: string,
  sendEmail = true
) {
  const session = await assertAdminSession();

  if (!(ticketStatusValues as readonly string[]).includes(toStatus)) {
    return { success: false, error: "Invalid status." };
  }

  const rows = await db
    .select({
      ticket: tickets,
      customer: customers,
    })
    .from(tickets)
    .innerJoin(customers, eq(tickets.customerId, customers.id))
    .where(eq(tickets.id, ticketId))
    .limit(1);

  if (rows.length === 0) {
    return { success: false, error: "Ticket not found." };
  }

  const { ticket, customer } = rows[0];
  const fromStatus = ticket.status;

  await db
    .update(tickets)
    .set({
      status: toStatus as (typeof ticketStatusValues)[number],
      deliveredAt: toStatus === "delivered" && !ticket.deliveredAt ? new Date() : ticket.deliveredAt,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId));

  await db.insert(ticketStatusHistory).values({
    ticketId,
    fromStatus,
    toStatus,
    note: note?.trim() || null,
    changedBy: session.adminId,
  });

  if (sendEmail && customer.email) {
    if (toStatus === "confirmed" && ticket.scheduledPickupDate) {
      await sendPickupConfirmedEmail({
        to: customer.email,
        customerName: customer.name,
        jobCode: ticket.jobCode,
        date: ticket.scheduledPickupDate,
        slot: ticket.pickupSlot,
      });
    } else if (toStatus === "ready") {
      await sendRepairReadyEmail({
        to: customer.email,
        customerName: customer.name,
        jobCode: ticket.jobCode,
        finalAmount: ticket.finalAmount ?? ticket.quoteAmount,
      });
    }
  }

  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath("/admin/tickets");
  revalidatePath("/admin");
  return { success: true };
}

export async function recordQuoteDecision(
  ticketId: string,
  decision: "approved" | "declined",
  approvalNote: string
) {
  const session = await assertAdminSession();

  const rows = await db
    .select({ status: tickets.status })
    .from(tickets)
    .where(eq(tickets.id, ticketId))
    .limit(1);
  if (rows.length === 0) return { success: false, error: "Ticket not found." };

  const fromStatus = rows[0].status;

  await db
    .update(tickets)
    .set({
      status: decision,
      quoteApprovedAt: decision === "approved" ? new Date() : null,
      approvalNote: approvalNote.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId));

  await db.insert(ticketStatusHistory).values({
    ticketId,
    fromStatus,
    toStatus: decision,
    note: approvalNote.trim() || `Quote ${decision}`,
    changedBy: session.adminId,
  });

  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath("/admin/tickets");
  return { success: true };
}

export async function addCallLog(ticketId: string, note: string) {
  const session = await assertAdminSession();
  const trimmed = note.trim();
  if (!trimmed) {
    return { success: false, error: "Call note cannot be empty." };
  }

  await db.insert(callLogs).values({
    ticketId,
    note: trimmed,
    calledBy: session.adminId,
  });

  revalidatePath(`/admin/tickets/${ticketId}`);
  return { success: true };
}

export async function saveDiagnosisReport(rawInput: unknown) {
  await assertAdminSession();
  const parsed = diagnosisReportSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid report data.",
    };
  }

  const data = parsed.data;
  const existing = await db
    .select()
    .from(diagnosisReports)
    .where(eq(diagnosisReports.ticketId, data.ticketId))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(diagnosisReports)
      .set({
        findings: data.findings,
        recommendedWork: data.recommendedWork,
        estimatedCost: data.estimatedCost,
        estimatedDays: data.estimatedDays ?? null,
        updatedAt: new Date(),
      })
      .where(eq(diagnosisReports.id, existing[0].id));

    revalidatePath(`/admin/tickets/${data.ticketId}`);
    revalidatePath(`/report/${existing[0].publicToken}`);
    return { success: true, publicToken: existing[0].publicToken };
  }

  // 32+ char cryptographically random unguessable token (48 hex chars = 192 bits)
  const publicToken = crypto.randomBytes(24).toString("hex");

  await db.insert(diagnosisReports).values({
    ticketId: data.ticketId,
    publicToken,
    findings: data.findings,
    recommendedWork: data.recommendedWork,
    estimatedCost: data.estimatedCost,
    estimatedDays: data.estimatedDays ?? null,
  });

  revalidatePath(`/admin/tickets/${data.ticketId}`);
  return { success: true, publicToken };
}

export async function sendDiagnosisReportToCustomer(ticketId: string) {
  const session = await assertAdminSession();

  const rows = await db
    .select({
      ticket: tickets,
      customer: customers,
      report: diagnosisReports,
    })
    .from(tickets)
    .innerJoin(customers, eq(tickets.customerId, customers.id))
    .innerJoin(diagnosisReports, eq(diagnosisReports.ticketId, tickets.id))
    .where(eq(tickets.id, ticketId))
    .limit(1);

  if (rows.length === 0) {
    return { success: false, error: "Save the diagnosis report first." };
  }

  const { ticket, customer, report } = rows[0];
  const reportUrl = `${siteConfig.url}/report/${report.publicToken}`;

  let emailed = false;
  if (customer.email) {
    emailed = await sendDiagnosisReportEmail({
      to: customer.email,
      customerName: customer.name,
      jobCode: ticket.jobCode,
      reportUrl,
      estimatedCost: report.estimatedCost,
    });
    if (emailed) {
      await db
        .update(diagnosisReports)
        .set({ sentViaEmailAt: new Date(), updatedAt: new Date() })
        .where(eq(diagnosisReports.id, report.id));
    }
  }

  // Move status to quote_sent if still earlier in pipeline
  if (["booked", "confirmed", "picked_up", "diagnosed"].includes(ticket.status)) {
    await db
      .update(tickets)
      .set({
        status: "quote_sent",
        quoteAmount: ticket.quoteAmount ?? report.estimatedCost,
        updatedAt: new Date(),
      })
      .where(eq(tickets.id, ticketId));

    await db.insert(ticketStatusHistory).values({
      ticketId,
      fromStatus: ticket.status,
      toStatus: "quote_sent",
      note: "Diagnosis report sent to customer",
      changedBy: session.adminId,
    });
  }

  revalidatePath(`/admin/tickets/${ticketId}`);
  return {
    success: true,
    emailed,
    reportUrl,
  };
}
