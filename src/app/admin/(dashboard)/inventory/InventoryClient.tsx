"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";
import { formatINR } from "@/lib/utils";
import {
  deleteInventoryItem,
  saveInventoryItem,
  toggleInventoryStatus,
} from "./actions";

export type InventoryItemRow = {
  id: string;
  title: string;
  brand: string;
  model: string;
  cpu: string;
  ram: string;
  storage: string;
  screenSize: string | null;
  gpu: string | null;
  batteryHealth: string | null;
  grade: "A" | "B" | "C";
  price: number;
  costPrice: number | null;
  status: "available" | "reserved" | "sold";
  notes: string | null;
  photos: string[];
};

const EMPTY_FORM = {
  title: "",
  brand: "",
  model: "",
  cpu: "",
  ram: "",
  storage: "",
  screenSize: "",
  gpu: "",
  batteryHealth: "",
  grade: "A" as "A" | "B" | "C",
  price: "",
  costPrice: "",
  status: "available" as "available" | "reserved" | "sold",
  notes: "",
};

export function InventoryClient({ items }: { items: InventoryItemRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: InventoryItemRow) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      brand: item.brand,
      model: item.model,
      cpu: item.cpu,
      ram: item.ram,
      storage: item.storage,
      screenSize: item.screenSize ?? "",
      gpu: item.gpu ?? "",
      batteryHealth: item.batteryHealth ?? "",
      grade: item.grade,
      price: String(item.price),
      costPrice: item.costPrice !== null ? String(item.costPrice) : "",
      status: item.status,
      notes: item.notes ?? "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveInventoryItem(editingId, {
        ...form,
        price: Number(form.price) || 0,
        costPrice: form.costPrice ? Number(form.costPrice) : null,
      });
      if (res.success) {
        setModalOpen(false);
      } else {
        setError(res.error || "Failed to save item.");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Laptop</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-ink-200 bg-white p-10 text-center text-sm text-ink-500">
          No inventory items found. Add your first refurbished laptop above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-white p-5 space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                    Grade {item.grade}
                  </span>
                  <select
                    value={item.status}
                    disabled={isPending}
                    onChange={(e) =>
                      startTransition(async () => {
                        await toggleInventoryStatus(
                          item.id,
                          e.target.value as "available" | "reserved" | "sold"
                        );
                      })
                    }
                    aria-label={`Status for ${item.title}`}
                    className="min-h-[34px] rounded-lg border border-ink-200 bg-white px-2 text-xs font-semibold"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>

                <h2 className="font-heading text-base font-bold text-ink-900">
                  {item.title}
                </h2>
                <p className="text-xs text-ink-600">
                  {item.brand} {item.model} &bull; {item.cpu} &bull; {item.ram} &bull;{" "}
                  {item.storage}
                </p>
                {item.notes && <p className="text-xs text-ink-500">{item.notes}</p>}
              </div>

              <div className="flex items-center justify-between border-t border-ink-200 pt-3">
                <div>
                  <div className="font-mono text-lg font-bold text-ink-900">
                    {formatINR(item.price)}
                  </div>
                  {item.costPrice !== null && (
                    <div className="font-mono text-xs text-ink-500">
                      Cost: {formatINR(item.costPrice)}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink-200 text-ink-700 hover:bg-ink-50"
                    aria-label={`Edit ${item.title}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await deleteInventoryItem(item.id);
                      })
                    }
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-ink-200 pb-3">
              <h2 className="font-heading text-lg font-bold text-ink-900">
                {editingId ? "Edit Inventory Item" : "Add Inventory Item"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-500 hover:bg-ink-50"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-ink-700">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Lenovo ThinkPad T480 i5 8th Gen"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Brand *</label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Model *</label>
                  <input
                    required
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">CPU *</label>
                  <input
                    required
                    value={form.cpu}
                    onChange={(e) => setForm({ ...form, cpu: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">RAM *</label>
                  <input
                    required
                    value={form.ram}
                    onChange={(e) => setForm({ ...form, ram: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Storage *</label>
                  <input
                    required
                    value={form.storage}
                    onChange={(e) => setForm({ ...form, storage: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Screen Size</label>
                  <input
                    value={form.screenSize}
                    onChange={(e) => setForm({ ...form, screenSize: e.target.value })}
                    placeholder='e.g. 14" FHD'
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">
                    Cost Price (₹, admin only)
                  </label>
                  <input
                    type="number"
                    value={form.costPrice}
                    onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Grade *</label>
                  <select
                    value={form.grade}
                    onChange={(e) =>
                      setForm({ ...form, grade: e.target.value as "A" | "B" | "C" })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-3 text-sm"
                  >
                    <option value="A">Grade A</option>
                    <option value="B">Grade B</option>
                    <option value="C">Grade C</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-700">Status *</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "available" | "reserved" | "sold",
                      })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-3 text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-ink-700">Notes</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] rounded-xl border border-ink-200 px-4 text-sm font-medium text-ink-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Save Item</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
