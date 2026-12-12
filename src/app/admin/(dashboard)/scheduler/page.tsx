import Link from "next/link";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { MapPin, Phone, Calendar, Truck } from "lucide-react";
import { db, isDatabaseConfigured } from "@/db";
import { customers, tickets } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { formatDateOnly, PICKUP_SLOT_LABELS } from "@/lib/utils";
import { TicketStatusBadge } from "@/components/admin/StatusBadge";
import { quickScheduleTicket } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminSchedulerPage() {
  await requireAdminSession();

  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Database is not configured.
      </div>
    );
  }

  const [scheduledRows, unscheduledBooked, readyDeliveries] = await Promise.all([
    db
      .select({
        id: tickets.id,
        jobCode: tickets.jobCode,
        status: tickets.status,
        area: tickets.area,
        address: tickets.address,
        pincode: tickets.pincode,
        scheduledPickupDate: tickets.scheduledPickupDate,
        pickupSlot: tickets.pickupSlot,
        customerName: customers.name,
        customerPhone: customers.phone,
      })
      .from(tickets)
      .innerJoin(customers, eq(tickets.customerId, customers.id))
      .where(
        and(
          isNotNull(tickets.scheduledPickupDate),
          ne(tickets.status, "delivered"),
          ne(tickets.status, "cancelled")
        )
      )
      .orderBy(asc(tickets.scheduledPickupDate), asc(tickets.area)),
    db
      .select({
        id: tickets.id,
        jobCode: tickets.jobCode,
        address: tickets.address,
        area: tickets.area,
        customerName: customers.name,
        customerPhone: customers.phone,
      })
      .from(tickets)
      .innerJoin(customers, eq(tickets.customerId, customers.id))
      .where(eq(tickets.status, "booked"))
      .orderBy(asc(tickets.createdAt)),
    db
      .select({
        id: tickets.id,
        jobCode: tickets.jobCode,
        address: tickets.address,
        area: tickets.area,
        finalAmount: tickets.finalAmount,
        quoteAmount: tickets.quoteAmount,
        customerName: customers.name,
        customerPhone: customers.phone,
      })
      .from(tickets)
      .innerJoin(customers, eq(tickets.customerId, customers.id))
      .where(eq(tickets.status, "ready")),
  ]);

  // Group scheduled rows by day -> area
  const byDay = new Map<string, Map<string, typeof scheduledRows>>();
  for (const row of scheduledRows) {
    const day = row.scheduledPickupDate ?? "Unscheduled";
    const areaKey = row.area?.trim() || "Area Unassigned";
    if (!byDay.has(day)) byDay.set(day, new Map());
    const areaMap = byDay.get(day)!;
    if (!areaMap.has(areaKey)) areaMap.set(areaKey, []);
    areaMap.get(areaKey)!.push(row);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink-900">
          Pickup &amp; Delivery Scheduler
        </h1>
        <p className="text-sm text-ink-600">
          Scheduled pickups grouped by day and area, plus unscheduled bookings and ready deliveries.
        </p>
      </div>

      {/* Unscheduled Booked Tickets */}
      <section className="rounded-2xl border border-brand-200 bg-brand-50/50 p-5 space-y-4">
        <h2 className="font-heading text-lg font-semibold text-ink-900">
          Unscheduled Bookings ({unscheduledBooked.length})
        </h2>
        {unscheduledBooked.length === 0 ? (
          <p className="text-sm text-ink-600">All new bookings have been scheduled.</p>
        ) : (
          <div className="space-y-3">
            {unscheduledBooked.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-brand-200 bg-white p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/tickets/${t.id}`}
                      className="font-mono text-sm font-bold text-brand-700 hover:underline"
                    >
                      {t.jobCode}
                    </Link>{" "}
                    <span className="text-sm font-semibold text-ink-900">
                      — {t.customerName}
                    </span>
                    <p className="text-xs text-ink-600">{t.address}</p>
                  </div>
                  <a
                    href={`tel:+91${t.customerPhone}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-ink-200 px-3 text-xs font-semibold text-ink-800"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-600" />
                    <span>{t.customerPhone}</span>
                  </a>
                </div>

                <form
                  action={quickScheduleTicket}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-4"
                >
                  <input type="hidden" name="ticketId" value={t.id} />
                  <input
                    type="text"
                    name="area"
                    defaultValue={t.area ?? ""}
                    placeholder="Area (e.g. Thane West)"
                    className="min-h-[40px] rounded-xl border border-ink-200 px-3 text-sm"
                  />
                  <input
                    type="date"
                    name="date"
                    required
                    className="min-h-[40px] rounded-xl border border-ink-200 px-3 text-sm"
                  />
                  <select
                    name="slot"
                    className="min-h-[40px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
                  >
                    <option value="morning">Morning (10–1)</option>
                    <option value="afternoon">Afternoon (1–5)</option>
                    <option value="evening">Evening (5–8)</option>
                  </select>
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Confirm Pickup
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Scheduled Pickups by Day & Area */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-900">
          <Calendar className="h-5 w-5 text-brand-600" aria-hidden="true" />
          <span>Scheduled Pickups</span>
        </h2>

        {byDay.size === 0 ? (
          <div className="rounded-2xl border border-ink-200 bg-white p-8 text-center text-sm text-ink-500">
            No scheduled pickups right now.
          </div>
        ) : (
          <div className="space-y-6">
            {Array.from(byDay.entries()).map(([day, areaMap]) => (
              <div
                key={day}
                className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4"
              >
                <h3 className="font-heading text-base font-bold text-ink-900 border-b border-ink-200 pb-2">
                  {formatDateOnly(day)}
                </h3>
                <div className="space-y-4">
                  {Array.from(areaMap.entries()).map(([areaName, list]) => (
                    <div key={areaName} className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                        {areaName} ({list.length})
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {list.map((item) => {
                          const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${item.address} ${item.pincode ?? ""}`
                          )}`;
                          return (
                            <div
                              key={item.id}
                              className="rounded-xl border border-ink-200 p-4 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <Link
                                  href={`/admin/tickets/${item.id}`}
                                  className="font-mono text-sm font-bold text-brand-700 hover:underline"
                                >
                                  {item.jobCode}
                                </Link>
                                <TicketStatusBadge status={item.status} />
                              </div>
                              <p className="text-sm font-semibold text-ink-900">
                                {item.customerName} &bull;{" "}
                                {item.pickupSlot
                                  ? PICKUP_SLOT_LABELS[item.pickupSlot]
                                  : "Any slot"}
                              </p>
                              <p className="text-xs text-ink-600">{item.address}</p>
                              <div className="flex flex-wrap gap-2 pt-1">
                                <a
                                  href={`tel:+91${item.customerPhone}`}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-ink-200 px-3 text-xs font-semibold text-ink-800"
                                >
                                  <Phone className="h-3.5 w-3.5 text-brand-600" />
                                  <span>{item.customerPhone}</span>
                                </a>
                                <a
                                  href={mapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700"
                                >
                                  <MapPin className="h-3.5 w-3.5" />
                                  <span>Google Maps</span>
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Ready for Delivery */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-ink-900">
          <Truck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <span>Ready for Delivery ({readyDeliveries.length})</span>
        </h2>
        {readyDeliveries.length === 0 ? (
          <div className="rounded-2xl border border-ink-200 bg-white p-6 text-sm text-ink-500">
            No laptops waiting for delivery.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {readyDeliveries.map((d) => {
              const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                d.address ?? ""
              )}`;
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/admin/tickets/${d.id}`}
                      className="font-mono text-sm font-bold text-brand-700 hover:underline"
                    >
                      {d.jobCode}
                    </Link>
                    <span className="text-xs font-semibold text-emerald-700">
                      {d.area || "Area unset"}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-ink-900">{d.customerName}</p>
                  <p className="text-xs text-ink-600">{d.address}</p>
                  <div className="flex gap-2 pt-1">
                    <a
                      href={`tel:+91${d.customerPhone}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-ink-200 px-3 text-xs font-semibold text-ink-800"
                    >
                      <Phone className="h-3.5 w-3.5 text-brand-600" />
                      <span>Call</span>
                    </a>
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Map</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
