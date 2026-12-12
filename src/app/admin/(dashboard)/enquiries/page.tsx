import { and, desc, eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { enquiries, inventory } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { EnquiryCard } from "./EnquiryCard";

export const dynamic = "force-dynamic";

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string }>;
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

  const typeFilter =
    params.type === "buy_laptop" ||
    params.type === "rent_laptop" ||
    params.type === "buy_parts" ||
    params.type === "free_consultation"
      ? params.type
      : "";
  const statusFilter =
    params.status === "new" ||
    params.status === "contacted" ||
    params.status === "closed"
      ? params.status
      : "";

  const conditions = [];
  if (typeFilter) conditions.push(eq(enquiries.type, typeFilter));
  if (statusFilter) conditions.push(eq(enquiries.status, statusFilter));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [rawRows, availableInventory] = await Promise.all([
    db
      .select()
      .from(enquiries)
      .where(whereClause)
      .orderBy(desc(enquiries.createdAt)),
    db
      .select({
        id: inventory.id,
        title: inventory.title,
        brand: inventory.brand,
        model: inventory.model,
        cpu: inventory.cpu,
        ram: inventory.ram,
        storage: inventory.storage,
        grade: inventory.grade,
        price: inventory.price,
      })
      .from(inventory)
      .where(eq(inventory.status, "available")),
  ]);

  // Sort "asap" requests first among "new" items
  const rows = [...rawRows].sort((a, b) => {
    const aAsapNew = a.status === "new" && a.preferredCallTime === "asap" ? 1 : 0;
    const bAsapNew = b.status === "new" && b.preferredCallTime === "asap" ? 1 : 0;
    if (aAsapNew !== bAsapNew) return bAsapNew - aAsapNew;
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  const nowMs = new Date().getTime();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink-900">
          Enquiries &amp; Consultations Inbox
        </h1>
        <p className="text-sm text-ink-600">
          Free call consultations, buy laptop, rental, and parts requests. ASAP new requests appear at the top.
        </p>
      </div>

      {/* Filters */}
      <form
        method="GET"
        className="flex flex-wrap gap-3 rounded-2xl border border-ink-200 bg-white p-4"
      >
        <select
          name="type"
          defaultValue={typeFilter}
          aria-label="Filter by enquiry type"
          className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
        >
          <option value="">All types</option>
          <option value="free_consultation">Free consultation</option>
          <option value="buy_laptop">Buy laptop</option>
          <option value="rent_laptop">Rent laptop</option>
          <option value="buy_parts">Buy parts</option>
        </select>

        <select
          name="status"
          defaultValue={statusFilter}
          aria-label="Filter by status"
          className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>

        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Filter
        </button>
      </form>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-ink-200 bg-white p-10 text-center text-sm text-ink-500">
          No enquiries found matching your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <EnquiryCard
              key={row.id}
              enquiry={{
                ...row,
                createdAt: row.createdAt.toISOString(),
                isOverdue:
                  row.type === "free_consultation" &&
                  row.status === "new" &&
                  nowMs - row.createdAt.getTime() > TWO_HOURS_MS,
              }}
              inventoryItems={availableInventory}
            />
          ))}
        </div>
      )}
    </div>
  );
}
