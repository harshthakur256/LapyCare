import { cn, TICKET_STATUS_LABELS } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  booked: "bg-brand-100 text-brand-800 border-brand-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  picked_up: "bg-indigo-50 text-indigo-700 border-indigo-200",
  diagnosed: "bg-amber-50 text-amber-800 border-amber-200",
  quote_sent: "bg-amber-100 text-amber-900 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  declined: "bg-red-50 text-red-700 border-red-200",
  repairing: "bg-orange-100 text-orange-800 border-orange-200",
  ready: "bg-emerald-100 text-emerald-800 border-emerald-200",
  delivered: "bg-ink-100 text-ink-800 border-ink-200",
  cancelled: "bg-ink-100 text-ink-500 border-ink-200",
};

export function TicketStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLES[status] ?? "bg-ink-100 text-ink-700 border-ink-200"
      )}
    >
      {TICKET_STATUS_LABELS[status] ?? status}
    </span>
  );
}
