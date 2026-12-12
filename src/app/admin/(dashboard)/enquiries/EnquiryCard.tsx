"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Laptop,
  Loader2,
  ArrowRight,
  Clock,
  TicketPlus,
} from "lucide-react";
import {
  CONSULTATION_TOPIC_LABELS,
  ENQUIRY_TYPE_LABELS,
  PREFERRED_CALL_TIME_LABELS,
  USE_CASE_LABELS,
  formatINR,
  formatIST,
} from "@/lib/utils";
import { buildWhatsAppLink, whatsappTemplates } from "@/lib/whatsapp";
import { convertEnquiryToTicket, updateEnquiry } from "./actions";

export type EnquiryRow = {
  id: string;
  name: string;
  phone: string;
  type: "buy_laptop" | "rent_laptop" | "buy_parts" | "free_consultation";
  budgetRange: string;
  useCase: "study" | "coding" | "gaming" | "office" | "other";
  preferredBrand: string | null;
  ramStorageNeeds: string | null;
  notes: string | null;
  status: "new" | "contacted" | "closed";
  consultationTopic:
    | "repair_advice"
    | "buy_advice"
    | "rent_advice"
    | "parts_advice"
    | "other"
    | null;
  preferredCallTime: "asap" | "morning" | "afternoon" | "evening" | null;
  convertedTicketId: string | null;
  adminNotes: string | null;
  createdAt: string;
  isOverdue: boolean;
};

export type AvailableInventoryHint = {
  id: string;
  title: string;
  brand: string;
  model: string;
  cpu: string;
  ram: string;
  storage: string;
  grade: string;
  price: number;
};

function matchesBudget(price: number, budgetRange: string): boolean {
  if (budgetRange === "Under ₹15k") return price <= 15000;
  if (budgetRange === "₹15k–25k") return price >= 14000 && price <= 26000;
  if (budgetRange === "₹25k–40k") return price >= 24000 && price <= 42000;
  if (budgetRange === "₹40k+") return price >= 38000;
  return true;
}

export function EnquiryCard({
  enquiry,
  inventoryItems,
}: {
  enquiry: EnquiryRow;
  inventoryItems: AvailableInventoryHint[];
}) {
  const [status, setStatus] = useState(enquiry.status);
  const [adminNotes, setAdminNotes] = useState(enquiry.adminNotes ?? "");
  const [convertedTicketId, setConvertedTicketId] = useState(
    enquiry.convertedTicketId
  );
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const isConsultation = enquiry.type === "free_consultation";

  const matchingItems =
    enquiry.type === "buy_laptop" ||
    (isConsultation && enquiry.consultationTopic === "buy_advice")
      ? inventoryItems.filter((item) => matchesBudget(item.price, enquiry.budgetRange))
      : [];

  const handleSave = () => {
    startTransition(async () => {
      await updateEnquiry(enquiry.id, status, adminNotes);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  const handleConvert = () => {
    startTransition(async () => {
      const res = await convertEnquiryToTicket(enquiry.id);
      if (res.success && res.ticketId) {
        setConvertedTicketId(res.ticketId);
        if (status === "new") setStatus("contacted");
      }
    });
  };

  const waMessage = isConsultation
    ? whatsappTemplates.consultationCallback({ customerName: enquiry.name })
    : `Hi ${enquiry.name}, thanks for contacting LapyCare regarding ${
        ENQUIRY_TYPE_LABELS[enquiry.type]
      }. When is a good time to discuss options?`;

  return (
    <div
      className={`rounded-2xl border bg-white p-5 space-y-4 ${
        enquiry.isOverdue
          ? "border-red-300 bg-red-50/30"
          : "border-ink-200"
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                isConsultation
                  ? "bg-orange-100 text-brand-800 border-brand-200"
                  : "bg-brand-50 text-brand-700 border-brand-200"
              }`}
            >
              {ENQUIRY_TYPE_LABELS[enquiry.type]}
            </span>
            {isConsultation && enquiry.preferredCallTime === "asap" && status === "new" && (
              <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                ASAP
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                status === "new"
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : status === "contacted"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-ink-100 text-ink-600 border-ink-200"
              }`}
            >
              {status.toUpperCase()}
            </span>
            {enquiry.isOverdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>Overdue (&gt;2h)</span>
              </span>
            )}
            <span className="text-xs text-ink-500">{formatIST(enquiry.createdAt)}</span>
          </div>
          <h2 className="mt-2 font-heading text-lg font-bold text-ink-900">
            {enquiry.name} &bull; <span className="font-mono">{enquiry.phone}</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`tel:+91${enquiry.phone}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3.5 text-xs font-semibold text-ink-800 hover:bg-ink-50"
          >
            <Phone className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            <span>Call</span>
          </a>
          <a
            href={buildWhatsAppLink(enquiry.phone, waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          {convertedTicketId ? (
            <Link
              href={`/admin/tickets/${convertedTicketId}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <span>Open Ticket</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            isConsultation && (
              <button
                type="button"
                onClick={handleConvert}
                disabled={isPending}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-ink-900 px-3.5 text-xs font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
              >
                <TicketPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Convert to pickup ticket</span>
              </button>
            )
          )}
        </div>
      </div>

      {isConsultation ? (
        <dl className="grid grid-cols-1 gap-3 rounded-xl bg-ink-50 p-3.5 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-ink-500">Topic</dt>
            <dd className="mt-0.5 font-semibold text-ink-900">
              {enquiry.consultationTopic
                ? CONSULTATION_TOPIC_LABELS[enquiry.consultationTopic] ??
                  enquiry.consultationTopic
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-500">Preferred Call Time</dt>
            <dd className="mt-0.5 font-semibold text-ink-900">
              {enquiry.preferredCallTime
                ? PREFERRED_CALL_TIME_LABELS[enquiry.preferredCallTime] ??
                  enquiry.preferredCallTime
                : "As soon as possible"}
            </dd>
          </div>
          {enquiry.notes && (
            <div className="sm:col-span-2">
              <dt className="text-ink-500">Customer Note</dt>
              <dd className="mt-0.5 text-ink-800">{enquiry.notes}</dd>
            </div>
          )}
        </dl>
      ) : (
        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-ink-50 p-3.5 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-ink-500">Budget</dt>
            <dd className="mt-0.5 font-semibold text-ink-900">{enquiry.budgetRange}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Use Case</dt>
            <dd className="mt-0.5 font-semibold text-ink-900">
              {USE_CASE_LABELS[enquiry.useCase]}
            </dd>
          </div>
          <div>
            <dt className="text-ink-500">Preferred Brand</dt>
            <dd className="mt-0.5 font-semibold text-ink-900">
              {enquiry.preferredBrand || "Any"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-500">RAM / Storage</dt>
            <dd className="mt-0.5 font-semibold text-ink-900">
              {enquiry.ramStorageNeeds || "—"}
            </dd>
          </div>
          {enquiry.notes && (
            <div className="col-span-2 sm:col-span-4">
              <dt className="text-ink-500">Customer Notes</dt>
              <dd className="mt-0.5 text-ink-800">{enquiry.notes}</dd>
            </div>
          )}
        </dl>
      )}

      {/* Matching inventory hint */}
      {(enquiry.type === "buy_laptop" ||
        (isConsultation && enquiry.consultationTopic === "buy_advice")) && (
        <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-800">
            <Laptop className="h-4 w-4" aria-hidden="true" />
            <span>Matching Available Inventory ({matchingItems.length})</span>
          </div>
          {matchingItems.length === 0 ? (
            <p className="mt-1 text-xs text-ink-600">
              No available inventory items currently match {enquiry.budgetRange}.
            </p>
          ) : (
            <ul className="mt-2 space-y-1 text-xs text-ink-800">
              {matchingItems.slice(0, 4).map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong> ({item.cpu}, {item.ram}, {item.storage}, Grade{" "}
                  {item.grade}) —{" "}
                  <span className="font-mono font-semibold">{formatINR(item.price)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Admin Controls */}
      <div className="flex flex-col gap-3 border-t border-ink-200 pt-3 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1 sm:w-44">
          <label className="text-xs font-semibold text-ink-700">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "new" | "contacted" | "closed")}
            className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
          >
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <label className="text-xs font-semibold text-ink-700">Admin Notes</label>
          <input
            type="text"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Call outcome, advice given, options suggested..."
            className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{saved ? "Saved" : "Save"}</span>
        </button>
      </div>
    </div>
  );
}
