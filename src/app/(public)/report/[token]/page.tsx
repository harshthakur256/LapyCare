import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Phone, MessageCircle, Wrench, ShieldCheck } from "lucide-react";
import { db, isDatabaseConfigured } from "@/db";
import { diagnosisReports, tickets } from "@/db/schema";
import { siteConfig } from "@/config/site";
import { formatINR, formatIST } from "@/lib/utils";
import { buildBusinessWhatsAppLink } from "@/lib/whatsapp";
import { PrintButton } from "@/components/ui/PrintButton";
import { ApproveReportButton } from "./ApproveReportButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Diagnosis Report",
  robots: { index: false, follow: false },
};

export default async function PublicDiagnosisReportPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  if (!token || token.length < 32 || !isDatabaseConfigured()) {
    notFound();
  }

  const rows = await db
    .select({
      report: diagnosisReports,
      ticket: {
        jobCode: tickets.jobCode,
        deviceType: tickets.deviceType,
        brand: tickets.brand,
        model: tickets.model,
        status: tickets.status,
        quoteApprovedAt: tickets.quoteApprovedAt,
      },
    })
    .from(diagnosisReports)
    .innerJoin(tickets, eq(diagnosisReports.ticketId, tickets.id))
    .where(eq(diagnosisReports.publicToken, token))
    .limit(1);

  if (rows.length === 0) {
    notFound();
  }

  const { report, ticket } = rows[0];
  const deviceName =
    [ticket.deviceType, ticket.brand, ticket.model].filter(Boolean).join(" ") ||
    "Laptop / Computer";

  const isAlreadyApproved =
    Boolean(ticket.quoteApprovedAt) ||
    ["approved", "repairing", "ready", "delivered"].includes(ticket.status);

  const approveWaLink = buildBusinessWhatsAppLink(
    `Hi LapyCare, I reviewed the diagnosis report for ${ticket.jobCode} (Estimate: ${formatINR(
      report.estimatedCost
    )}) and would like to approve the repair.`
  );

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-4 flex items-center justify-between no-print">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">
          Official Diagnosis Report
        </span>
        <PrintButton label="Print Report" />
      </div>

      <article className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm sm:p-8 print:border-0 print:p-0 print:shadow-none">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-ink-200 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
              <Wrench className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-heading text-xl font-bold text-ink-900">
                Lapy<span className="text-brand-600">Care</span> Diagnosis Report
              </h1>
              <p className="text-xs text-ink-500">{siteConfig.tagline}</p>
            </div>
          </div>
          <div className="sm:text-right">
            <div className="text-xs font-semibold uppercase text-ink-500">Job ID</div>
            <div className="font-mono text-lg font-bold text-ink-900">
              {ticket.jobCode}
            </div>
          </div>
        </div>

        {/* Meta */}
        <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-ink-50 p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">Device</dt>
            <dd className="mt-1 font-medium text-ink-900">{deviceName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">Report Date</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {formatIST(report.updatedAt, "dd MMM yyyy")}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">
              Est. Turnaround
            </dt>
            <dd className="mt-1 font-medium text-ink-900">
              {report.estimatedDays
                ? `${report.estimatedDays} day${report.estimatedDays > 1 ? "s" : ""}`
                : "To be confirmed"}
            </dd>
          </div>
        </dl>

        {/* Findings & Recommended Work */}
        <div className="mt-6 space-y-6">
          <div>
            <h2 className="font-heading text-base font-semibold text-ink-900">
              Inspection Findings
            </h2>
            <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-ink-700">
              {report.findings}
            </p>
          </div>

          <div>
            <h2 className="font-heading text-base font-semibold text-ink-900">
              Recommended Work
            </h2>
            <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-ink-700">
              {report.recommendedWork}
            </p>
          </div>
        </div>

        {/* Cost Box */}
        <div className="mt-8 rounded-2xl border border-brand-200 bg-brand-50/70 p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Estimated Repair Cost
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-ink-900">
                {formatINR(report.estimatedCost)}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-600">
              <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
              <span>Pay only on delivery (Cash or UPI)</span>
            </div>
          </div>
        </div>

        {/* Approve Actions */}
        <div className="no-print mt-8 space-y-3">
          <ApproveReportButton token={token} initialApproved={isAlreadyApproved} />

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={`tel:${siteConfig.phone}`}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-800 transition-colors hover:bg-ink-50 active:scale-[0.98]"
            >
              <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <span>Call Us</span>
            </a>
            <a
              href={approveWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-100 active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Message on WhatsApp</span>
            </a>
          </div>
        </div>
      </article>
    </section>
  );
}
