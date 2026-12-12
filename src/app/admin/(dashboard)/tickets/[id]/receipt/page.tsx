import { notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import { customers, tickets } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { formatDateOnly, formatIST } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { PrintButton } from "@/components/ui/PrintButton";

export const dynamic = "force-dynamic";

export default async function PickupReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const rows = await db
    .select({ ticket: tickets, customer: customers })
    .from(tickets)
    .innerJoin(customers, eq(tickets.customerId, customers.id))
    .where(eq(tickets.id, id))
    .limit(1);

  if (rows.length === 0) notFound();
  const { ticket, customer } = rows[0];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="no-print flex items-center justify-between">
        <Link
          href={`/admin/tickets/${ticket.id}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Ticket</span>
        </Link>
        <PrintButton label="Print Receipt" />
      </div>

      <div className="rounded-2xl border border-ink-200 bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between border-b border-ink-200 pb-6">
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink-900">
              Lapy<span className="text-brand-600">Care</span> Pickup Receipt
            </h1>
            <p className="mt-1 text-xs text-ink-500">
              {siteConfig.tagline} &bull; {siteConfig.phone}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold uppercase text-ink-500">Job ID</div>
            <div className="font-mono text-xl font-bold text-ink-900">
              {ticket.jobCode}
            </div>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">Customer</dt>
            <dd className="mt-1 font-medium text-ink-900">{customer.name}</dd>
            <dd className="text-ink-600">{customer.phone}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">Pickup Date</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {ticket.scheduledPickupDate
                ? formatDateOnly(ticket.scheduledPickupDate)
                : formatIST(ticket.createdAt, "dd MMM yyyy")}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase text-ink-500">Address</dt>
            <dd className="mt-1 text-ink-800">{ticket.address}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">Device</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {[ticket.deviceType, ticket.brand, ticket.model].filter(Boolean).join(" ") ||
                "To be recorded"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-ink-500">Serial Number</dt>
            <dd className="mt-1 font-mono text-ink-800">
              {ticket.serialNumber || "—"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase text-ink-500">
              Condition Notes
            </dt>
            <dd className="mt-1 text-ink-800">
              {ticket.pickupConditionNotes || "Standard physical condition"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase text-ink-500">
              Accessories Received
            </dt>
            <dd className="mt-1 text-ink-800">
              {ticket.accessoriesReceived || "None"}
            </dd>
          </div>
        </dl>

        <div className="mt-8 border-t border-ink-200 pt-4 text-xs leading-relaxed text-ink-500">
          We do not access personal files; customers are advised to back up important data
          beforehand. Repair work begins only after you approve the written diagnosis report
          and quote.
        </div>
      </div>
    </div>
  );
}
