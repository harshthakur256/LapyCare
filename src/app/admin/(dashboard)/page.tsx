import Link from "next/link";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  Inbox,
  CalendarCheck,
  Wrench,
  PackageCheck,
  MessageSquarePlus,
  PhoneCall,
  ArrowRight,
} from "lucide-react";
import { db, isDatabaseConfigured } from "@/db";
import { customers, enquiries, tickets } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { formatIST } from "@/lib/utils";
import { TicketStatusBadge } from "@/components/admin/StatusBadge";

export const dynamic = "force-dynamic";

function getTodayISTDateString(): string {
  const nowIst = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  const y = nowIst.getFullYear();
  const m = String(nowIst.getMonth() + 1).padStart(2, "0");
  const d = String(nowIst.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default async function AdminOverviewPage() {
  await requireAdminSession();

  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Database is not configured. Set <code>DATABASE_URL</code> and run migrations to view live metrics.
      </div>
    );
  }

  const today = getTodayISTDateString();

  const [
    bookedCountRes,
    todayPickupsRes,
    repairingCountRes,
    readyCountRes,
    newEnquiriesRes,
    newConsultationsRes,
    recentTickets,
  ] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tickets)
      .where(eq(tickets.status, "booked")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tickets)
      .where(
        and(
          eq(tickets.scheduledPickupDate, today),
          sql`${tickets.status} NOT IN ('cancelled', 'delivered')`
        )
      ),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tickets)
      .where(eq(tickets.status, "repairing")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(tickets)
      .where(eq(tickets.status, "ready")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(enquiries)
      .where(and(eq(enquiries.status, "new"), sql`${enquiries.type} != 'free_consultation'`)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(enquiries)
      .where(and(eq(enquiries.status, "new"), eq(enquiries.type, "free_consultation"))),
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
      .orderBy(desc(tickets.createdAt))
      .limit(8),
  ]);

  const cards = [
    {
      label: "New Bookings",
      count: bookedCountRes[0]?.count ?? 0,
      href: "/admin/tickets?status=booked",
      icon: Inbox,
      highlight: true,
    },
    {
      label: "Pickups Today",
      count: todayPickupsRes[0]?.count ?? 0,
      href: "/admin/scheduler",
      icon: CalendarCheck,
      highlight: false,
    },
    {
      label: "In Repair",
      count: repairingCountRes[0]?.count ?? 0,
      href: "/admin/tickets?status=repairing",
      icon: Wrench,
      highlight: false,
    },
    {
      label: "Ready for Delivery",
      count: readyCountRes[0]?.count ?? 0,
      href: "/admin/tickets?status=ready",
      icon: PackageCheck,
      highlight: false,
    },
    {
      label: "New Enquiries",
      count: newEnquiriesRes[0]?.count ?? 0,
      href: "/admin/enquiries?status=new",
      icon: MessageSquarePlus,
      highlight: false,
    },
    {
      label: "New Consultation Requests",
      count: newConsultationsRes[0]?.count ?? 0,
      href: "/admin/enquiries?type=free_consultation&status=new",
      icon: PhoneCall,
      highlight: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink-900">Overview</h1>
          <p className="text-sm text-ink-600">
            Daily summary for pickups, repairs, and enquiries.
          </p>
        </div>
        <Link
          href="/admin/tickets"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <span>All Tickets</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`group rounded-2xl border p-5 transition-all hover:shadow-sm ${
                card.highlight
                  ? "border-brand-200 bg-brand-50/70 hover:border-brand-300"
                  : "border-ink-200 bg-white hover:border-ink-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                  {card.label}
                </span>
                <Icon
                  className={`h-5 w-5 ${
                    card.highlight ? "text-brand-600" : "text-ink-400 group-hover:text-brand-600"
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 font-mono text-3xl font-bold text-ink-900">
                {card.count}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent Tickets */}
      <div className="rounded-2xl border border-ink-200 bg-white">
        <div className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
          <h2 className="font-heading text-lg font-semibold text-ink-900">
            Recent Tickets
          </h2>
          <Link
            href="/admin/tickets"
            className="text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            View all
          </Link>
        </div>

        {recentTickets.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-500">
            No repair tickets yet. New bookings from the website will appear here.
          </div>
        ) : (
          <div className="divide-y divide-ink-200">
            {recentTickets.map((t) => (
              <Link
                key={t.id}
                href={`/admin/tickets/${t.id}`}
                className="flex flex-col justify-between gap-2 px-5 py-4 transition-colors hover:bg-ink-50 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-ink-900">
                      {t.jobCode}
                    </span>
                    <TicketStatusBadge status={t.status} />
                  </div>
                  <p className="mt-1 truncate text-sm text-ink-700">
                    {t.customerName} &bull; {t.customerPhone}
                    {t.area ? ` • ${t.area}` : ""}
                  </p>
                </div>
                <div className="text-xs text-ink-500">
                  {formatIST(t.createdAt, "dd MMM, h:mm a")}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
