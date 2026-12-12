import Link from "next/link";
import { and, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { Phone, MessageCircle, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { db, isDatabaseConfigured } from "@/db";
import { customers, tickets } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { formatIST, TICKET_STATUS_LABELS } from "@/lib/utils";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ticketStatusValues } from "@/lib/validators";
import { TicketStatusBadge } from "@/components/admin/StatusBadge";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  await requireAdminSession();
  const params = await searchParams;

  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Database is not configured.
      </div>
    );
  }

  const statusFilter =
    params.status && (ticketStatusValues as readonly string[]).includes(params.status)
      ? params.status
      : "";
  const searchQuery = params.q?.trim() || "";
  const fromDate = params.from?.trim() || "";
  const toDate = params.to?.trim() || "";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);

  const conditions = [];
  if (statusFilter) {
    conditions.push(eq(tickets.status, statusFilter as (typeof ticketStatusValues)[number]));
  }
  if (fromDate) {
    conditions.push(gte(tickets.createdAt, new Date(`${fromDate}T00:00:00+05:30`)));
  }
  if (toDate) {
    conditions.push(lte(tickets.createdAt, new Date(`${toDate}T23:59:59+05:30`)));
  }
  if (searchQuery) {
    conditions.push(
      or(
        ilike(tickets.jobCode, `%${searchQuery}%`),
        ilike(customers.name, `%${searchQuery}%`),
        ilike(customers.phone, `%${searchQuery}%`)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [countRes, rows] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tickets)
      .innerJoin(customers, eq(tickets.customerId, customers.id))
      .where(whereClause),
    db
      .select({
        id: tickets.id,
        jobCode: tickets.jobCode,
        status: tickets.status,
        area: tickets.area,
        createdAt: tickets.createdAt,
        customerName: customers.name,
        customerPhone: customers.phone,
      })
      .from(tickets)
      .innerJoin(customers, eq(tickets.customerId, customers.id))
      .where(whereClause)
      .orderBy(desc(tickets.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  const total = countRes[0]?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (statusFilter) sp.set("status", statusFilter);
    if (searchQuery) sp.set("q", searchQuery);
    if (fromDate) sp.set("from", fromDate);
    if (toDate) sp.set("to", toDate);
    sp.set("page", String(targetPage));
    return `/admin/tickets?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink-900">Repair Tickets</h1>
        <p className="text-sm text-ink-600">{total} total ticket(s)</p>
      </div>

      {/* Filters */}
      <form
        method="GET"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-ink-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="relative lg:col-span-2">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden="true"
          />
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Search job code, name, or phone"
            aria-label="Search tickets"
            className="min-h-[44px] w-full rounded-xl border border-ink-200 pl-10 pr-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none"
          />
        </div>

        <select
          name="status"
          defaultValue={statusFilter}
          aria-label="Filter by status"
          className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none"
        >
          <option value="">All statuses</option>
          {ticketStatusValues.map((s) => (
            <option key={s} value={s}>
              {TICKET_STATUS_LABELS[s] ?? s}
            </option>
          ))}
        </select>

        <input
          type="date"
          name="from"
          defaultValue={fromDate}
          aria-label="From date"
          className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none"
        />

        <div className="flex gap-2">
          <input
            type="date"
            name="to"
            defaultValue={toDate}
            aria-label="To date"
            className="min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm text-ink-900 focus:border-brand-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Apply
          </button>
        </div>
      </form>

      {/* Empty State */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-ink-200 bg-white p-10 text-center">
          <p className="font-heading text-base font-semibold text-ink-900">
            No tickets match your filters
          </p>
          <p className="mt-1 text-sm text-ink-500">
            Try clearing your search or status filter.
          </p>
          <Link
            href="/admin/tickets"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-ink-200 px-4 text-sm font-medium text-ink-700 hover:bg-ink-50"
          >
            Reset filters
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-ink-200 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink-200 bg-ink-50 text-xs font-semibold uppercase tracking-wider text-ink-600">
                <tr>
                  <th className="px-4 py-3">Job ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Area</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-200">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-ink-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-ink-900">
                      <Link
                        href={`/admin/tickets/${row.id}`}
                        className="text-brand-700 hover:underline"
                      >
                        {row.jobCode}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink-900">{row.customerName}</div>
                      <div className="text-xs text-ink-500">{row.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-ink-600">{row.area || "—"}</td>
                    <td className="px-4 py-3">
                      <TicketStatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-500">
                      {formatIST(row.createdAt, "dd MMM yyyy")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <a
                          href={`tel:+91${row.customerPhone}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-700 hover:bg-ink-100"
                          title="Call customer"
                          aria-label={`Call ${row.customerName}`}
                        >
                          <Phone className="h-4 w-4" aria-hidden="true" />
                        </a>
                        <a
                          href={buildWhatsAppLink(row.customerPhone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
                          title="WhatsApp customer"
                          aria-label={`WhatsApp ${row.customerName}`}
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {rows.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl border border-ink-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/admin/tickets/${row.id}`}
                    className="font-mono text-base font-bold text-brand-700"
                  >
                    {row.jobCode}
                  </Link>
                  <TicketStatusBadge status={row.status} />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-ink-900">
                  {row.customerName}
                </p>
                <p className="text-xs text-ink-500">
                  {row.customerPhone} {row.area ? `• ${row.area}` : ""} &bull;{" "}
                  {formatIST(row.createdAt, "dd MMM yyyy")}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <Link
                    href={`/admin/tickets/${row.id}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white"
                  >
                    Open
                  </Link>
                  <a
                    href={`tel:+91${row.customerPhone}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-ink-200 px-3 text-xs font-semibold text-ink-800"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppLink(row.customerPhone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Link
                href={buildPageHref(Math.max(1, page - 1))}
                aria-disabled={page <= 1}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-ink-200 bg-white px-4 text-sm font-medium ${
                  page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-ink-50"
                }`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </Link>
              <span className="text-sm text-ink-600">
                Page {page} of {totalPages}
              </span>
              <Link
                href={buildPageHref(Math.min(totalPages, page + 1))}
                aria-disabled={page >= totalPages}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-ink-200 bg-white px-4 text-sm font-medium ${
                  page >= totalPages ? "pointer-events-none opacity-40" : "hover:bg-ink-50"
                }`}
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
