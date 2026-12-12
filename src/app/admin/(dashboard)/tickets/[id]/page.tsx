import { notFound } from "next/navigation";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import {
  callLogs,
  customers,
  diagnosisReports,
  tickets,
  ticketStatusHistory,
} from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { TicketDetailClient } from "./TicketDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const rows = await db
    .select({
      ticket: tickets,
      customer: customers,
    })
    .from(tickets)
    .innerJoin(customers, eq(tickets.customerId, customers.id))
    .where(eq(tickets.id, id))
    .limit(1);

  if (rows.length === 0) {
    notFound();
  }

  const { ticket, customer } = rows[0];

  const [reportRows, historyRows, logRows] = await Promise.all([
    db
      .select()
      .from(diagnosisReports)
      .where(eq(diagnosisReports.ticketId, id))
      .limit(1),
    db
      .select()
      .from(ticketStatusHistory)
      .where(eq(ticketStatusHistory.ticketId, id))
      .orderBy(desc(ticketStatusHistory.createdAt)),
    db
      .select()
      .from(callLogs)
      .where(eq(callLogs.ticketId, id))
      .orderBy(desc(callLogs.createdAt)),
  ]);

  const report = reportRows[0] ?? null;

  return (
    <div className="space-y-4">
      <Link
        href="/admin/tickets"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Tickets</span>
      </Link>

      <TicketDetailClient
        ticket={{
          ...ticket,
          quoteApprovedAt: ticket.quoteApprovedAt?.toISOString() ?? null,
          deliveredAt: ticket.deliveredAt?.toISOString() ?? null,
          createdAt: ticket.createdAt.toISOString(),
        }}
        customer={customer}
        report={
          report
            ? {
                publicToken: report.publicToken,
                findings: report.findings,
                recommendedWork: report.recommendedWork,
                estimatedCost: report.estimatedCost,
                estimatedDays: report.estimatedDays,
                sentViaEmailAt: report.sentViaEmailAt?.toISOString() ?? null,
              }
            : null
        }
        history={historyRows.map((h) => ({
          id: h.id,
          fromStatus: h.fromStatus,
          toStatus: h.toStatus,
          note: h.note,
          createdAt: h.createdAt.toISOString(),
        }))}
        callLogs={logRows.map((l) => ({
          id: l.id,
          note: l.note,
          createdAt: l.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
