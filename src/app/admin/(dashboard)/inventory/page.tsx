import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { inventory } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { InventoryClient } from "./InventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; grade?: string; status?: string }>;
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

  const q = params.q?.trim() || "";
  const gradeFilter =
    params.grade === "A" || params.grade === "B" || params.grade === "C"
      ? params.grade
      : "";
  const statusFilter =
    params.status === "available" ||
    params.status === "reserved" ||
    params.status === "sold"
      ? params.status
      : "";

  const conditions = [];
  if (gradeFilter) conditions.push(eq(inventory.grade, gradeFilter));
  if (statusFilter) conditions.push(eq(inventory.status, statusFilter));
  if (q) {
    conditions.push(
      or(
        ilike(inventory.title, `%${q}%`),
        ilike(inventory.brand, `%${q}%`),
        ilike(inventory.model, `%${q}%`),
        ilike(inventory.cpu, `%${q}%`)
      )
    );
  }

  const rows = await db
    .select()
    .from(inventory)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(inventory.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink-900">
          Laptop Inventory
        </h1>
        <p className="text-sm text-ink-600">
          Private admin inventory for matching second-hand laptop enquiries.
        </p>
      </div>

      <form
        method="GET"
        className="flex flex-wrap gap-3 rounded-2xl border border-ink-200 bg-white p-4"
      >
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search title, brand, model, CPU..."
          className="min-h-[44px] flex-1 rounded-xl border border-ink-200 px-3 text-sm"
        />
        <select
          name="grade"
          defaultValue={gradeFilter}
          className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
        >
          <option value="">All grades</option>
          <option value="A">Grade A</option>
          <option value="B">Grade B</option>
          <option value="C">Grade C</option>
        </select>
        <select
          name="status"
          defaultValue={statusFilter}
          className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Filter
        </button>
      </form>

      <InventoryClient items={rows} />
    </div>
  );
}
