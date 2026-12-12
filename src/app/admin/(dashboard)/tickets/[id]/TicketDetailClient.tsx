"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  MessageCircle,
  Printer,
  Plus,
  Trash2,
  Upload,
  Check,
  X,
  Send,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
} from "lucide-react";
import type { PartUsed } from "@/db/schema";
import {
  formatINR,
  formatIST,
  TICKET_STATUS_LABELS,
} from "@/lib/utils";
import { ticketStatusValues } from "@/lib/validators";
import { buildWhatsAppLink, whatsappTemplates } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site";
import { TicketStatusBadge } from "@/components/admin/StatusBadge";
import {
  addCallLog,
  changeTicketStatus,
  recordQuoteDecision,
  saveDiagnosisReport,
  sendDiagnosisReportToCustomer,
  updateTicketDetails,
} from "./actions";

type Props = {
  ticket: {
    id: string;
    jobCode: string;
    status: string;
    address: string | null;
    landmark: string | null;
    pincode: string | null;
    area: string | null;
    scheduledPickupDate: string | null;
    pickupSlot: string | null;
    deviceType: string | null;
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    reportedIssue: string | null;
    pickupConditionNotes: string | null;
    accessoriesReceived: string | null;
    pickupPhotos: string[];
    diagnosisNotes: string | null;
    partsUsed: PartUsed[];
    quoteAmount: number | null;
    finalAmount: number | null;
    partsCostTotal: number | null;
    quoteApprovedAt: string | null;
    approvalNote: string | null;
    paymentMethod: string | null;
    deliveredAt: string | null;
    createdAt: string;
  };
  customer: {
    name: string;
    phone: string;
    email: string | null;
  };
  report: {
    publicToken: string;
    findings: string;
    recommendedWork: string;
    estimatedCost: number;
    estimatedDays: number | null;
    sentViaEmailAt: string | null;
  } | null;
  history: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    createdAt: string;
  }>;
  callLogs: Array<{
    id: string;
    note: string;
    createdAt: string;
  }>;
};

export function TicketDetailClient({
  ticket,
  customer,
  report,
  history,
  callLogs,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Editable ticket fields
  const [address, setAddress] = useState(ticket.address ?? "");
  const [area, setArea] = useState(ticket.area ?? "");
  const [scheduledDate, setScheduledDate] = useState(ticket.scheduledPickupDate ?? "");
  const [pickupSlot, setPickupSlot] = useState<"" | "morning" | "afternoon" | "evening">(
    (ticket.pickupSlot as "" | "morning" | "afternoon" | "evening") ?? ""
  );
  const [deviceType, setDeviceType] = useState(ticket.deviceType ?? "Laptop");
  const [brand, setBrand] = useState(ticket.brand ?? "");
  const [model, setModel] = useState(ticket.model ?? "");
  const [serialNumber, setSerialNumber] = useState(ticket.serialNumber ?? "");
  const [reportedIssue, setReportedIssue] = useState(ticket.reportedIssue ?? "");
  const [pickupConditionNotes, setPickupConditionNotes] = useState(
    ticket.pickupConditionNotes ?? ""
  );
  const [accessoriesReceived, setAccessoriesReceived] = useState(
    ticket.accessoriesReceived ?? ""
  );
  const [pickupPhotos, setPickupPhotos] = useState<string[]>(ticket.pickupPhotos);
  const [diagnosisNotes, setDiagnosisNotes] = useState(ticket.diagnosisNotes ?? "");
  const [partsUsed, setPartsUsed] = useState<PartUsed[]>(ticket.partsUsed);
  const [quoteAmount, setQuoteAmount] = useState(
    ticket.quoteAmount !== null ? String(ticket.quoteAmount) : ""
  );
  const [finalAmount, setFinalAmount] = useState(
    ticket.finalAmount !== null ? String(ticket.finalAmount) : ""
  );
  const [paymentMethod, setPaymentMethod] = useState<"" | "cash" | "upi">(
    (ticket.paymentMethod as "" | "cash" | "upi") ?? ""
  );

  // Status & approval
  const [nextStatus, setNextStatus] = useState(ticket.status);
  const [statusNote, setStatusNote] = useState("");
  const [sendStatusEmail, setSendStatusEmail] = useState(true);
  const [approvalNote, setApprovalNote] = useState(ticket.approvalNote ?? "");

  // Call log
  const [callNote, setCallNote] = useState("");

  // Diagnosis report
  const [findings, setFindings] = useState(report?.findings ?? "");
  const [recommendedWork, setRecommendedWork] = useState(report?.recommendedWork ?? "");
  const [estimatedCost, setEstimatedCost] = useState(
    report ? String(report.estimatedCost) : quoteAmount
  );
  const [estimatedDays, setEstimatedDays] = useState(
    report?.estimatedDays !== null && report?.estimatedDays !== undefined
      ? String(report.estimatedDays)
      : ""
  );
  const [reportToken, setReportToken] = useState<string | null>(
    report?.publicToken ?? null
  );
  const [copiedWa, setCopiedWa] = useState(false);

  const partsTotal = partsUsed.reduce(
    (sum, item) => sum + (Number.isFinite(item.cost) ? Math.max(0, item.cost) : 0),
    0
  );

  const reportUrl = reportToken ? `${siteConfig.url}/report/${reportToken}` : null;
  const reportWaLink = reportUrl
    ? buildWhatsAppLink(
        customer.phone,
        whatsappTemplates.reportReady({
          customerName: customer.name,
          jobCode: ticket.jobCode,
          reportUrl,
          estimatedCost: Number(estimatedCost) || undefined,
        })
      )
    : null;

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveDetails = () => {
    startTransition(async () => {
      await updateTicketDetails(ticket.id, {
        address,
        area,
        scheduledPickupDate: scheduledDate,
        pickupSlot,
        deviceType,
        brand,
        model,
        serialNumber,
        reportedIssue,
        pickupConditionNotes,
        accessoriesReceived,
        pickupPhotos,
        diagnosisNotes,
        partsUsed,
        quoteAmount: quoteAmount ? Number(quoteAmount) : null,
        finalAmount: finalAmount ? Number(finalAmount) : null,
        paymentMethod,
      });
      showToast("Ticket details saved.");
    });
  };

  const handleStatusUpdate = () => {
    startTransition(async () => {
      const res = await changeTicketStatus(ticket.id, nextStatus, statusNote, sendStatusEmail);
      if (res.success) {
        setStatusNote("");
        showToast(`Status updated to ${TICKET_STATUS_LABELS[nextStatus] ?? nextStatus}.`);
      } else {
        showToast(res.error || "Failed to update status.");
      }
    });
  };

  const handleQuoteDecision = (decision: "approved" | "declined") => {
    startTransition(async () => {
      await recordQuoteDecision(ticket.id, decision, approvalNote);
      showToast(`Quote marked ${decision}.`);
    });
  };

  const handleAddCallLog = () => {
    if (!callNote.trim()) return;
    startTransition(async () => {
      await addCallLog(ticket.id, callNote);
      setCallNote("");
      showToast("Call log added.");
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "pickups");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (res.ok && json.url) {
          uploadedUrls.push(json.url);
        }
      }
      if (uploadedUrls.length > 0) {
        const updated = [...pickupPhotos, ...uploadedUrls];
        setPickupPhotos(updated);
        startTransition(async () => {
          await updateTicketDetails(ticket.id, {
            area,
            scheduledPickupDate: scheduledDate,
            pickupSlot,
            deviceType,
            brand,
            model,
            serialNumber,
            reportedIssue,
            pickupConditionNotes,
            accessoriesReceived,
            pickupPhotos: updated,
            diagnosisNotes,
            partsUsed,
            quoteAmount: quoteAmount ? Number(quoteAmount) : null,
            finalAmount: finalAmount ? Number(finalAmount) : null,
            paymentMethod,
          });
        });
        showToast(`Uploaded ${uploadedUrls.length} photo(s).`);
      } else {
        showToast("Photo upload failed (check BLOB_READ_WRITE_TOKEN).");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveReport = () => {
    startTransition(async () => {
      const res = await saveDiagnosisReport({
        ticketId: ticket.id,
        findings,
        recommendedWork,
        estimatedCost: Number(estimatedCost) || 0,
        estimatedDays: estimatedDays ? Number(estimatedDays) : null,
      });
      if (res.success && res.publicToken) {
        setReportToken(res.publicToken);
        showToast("Diagnosis report saved.");
      } else {
        showToast(res.error || "Could not save report.");
      }
    });
  };

  const handleSendReport = () => {
    startTransition(async () => {
      const res = await sendDiagnosisReportToCustomer(ticket.id);
      if (res.success) {
        showToast(
          res.emailed
            ? "Report emailed & status updated to Quote Sent."
            : "Status updated to Quote Sent. Share the WhatsApp link below."
        );
      } else {
        showToast(res.error || "Failed to send report.");
      }
    });
  };

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${ticket.address} ${ticket.pincode ?? ""}`
  )}`;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold text-ink-900">
              {ticket.jobCode}
            </h1>
            <TicketStatusBadge status={ticket.status} />
          </div>
          <p className="mt-1 text-xs text-ink-500">
            Created {formatIST(ticket.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`tel:+91${customer.phone}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 text-sm font-semibold text-ink-800 hover:bg-ink-50"
          >
            <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <span>Call</span>
          </a>
          <a
            href={buildWhatsAppLink(
              customer.phone,
              whatsappTemplates.pickupConfirmed({
                customerName: customer.name,
                jobCode: ticket.jobCode,
                date: scheduledDate || null,
                slot: pickupSlot || null,
              })
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 text-sm font-semibold text-brand-700 hover:bg-brand-100"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <Link
            href={`/admin/tickets/${ticket.id}/receipt`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 text-sm font-semibold text-ink-800 hover:bg-ink-50"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Pickup Receipt</span>
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-900"
        >
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Customer & Pickup Scheduling */}
          <section className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">
              Customer &amp; Pickup Schedule
            </h2>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <span className="text-ink-500">Name:</span>{" "}
                <strong className="text-ink-900">{customer.name}</strong>
              </div>
              <div>
                <span className="text-ink-500">Phone:</span>{" "}
                <strong className="text-ink-900">{customer.phone}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-ink-500">Email:</span>{" "}
                <span className="text-ink-900">{customer.email || "—"}</span>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-ink-700">Address</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Pickup address (fill in if converted from consultation)"
                    className="min-h-[40px] flex-1 rounded-xl border border-ink-200 px-3 text-sm"
                  />
                  {address && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Map
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-ink-200 pt-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Area (for scheduler)</label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Thane West"
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Pickup Date</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Slot</label>
                <select
                  value={pickupSlot}
                  onChange={(e) =>
                    setPickupSlot(e.target.value as "" | "morning" | "afternoon" | "evening")
                  }
                  className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
                >
                  <option value="">Select slot</option>
                  <option value="morning">Morning (10–1)</option>
                  <option value="afternoon">Afternoon (1–5)</option>
                  <option value="evening">Evening (5–8)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Device & Pickup Record */}
          <section className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">
              Device &amp; Pickup Record
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Device Type</label>
                <input
                  type="text"
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  placeholder="Laptop / Desktop / MacBook"
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Brand</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Dell, HP, Lenovo, Apple..."
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Model</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Inspiron 15 3520"
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Serial Number</label>
                <input
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm font-mono"
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-ink-700">Reported Issue</label>
                <textarea
                  rows={2}
                  value={reportedIssue}
                  onChange={(e) => setReportedIssue(e.target.value)}
                  placeholder="Issue described by customer on call"
                  className="rounded-xl border border-ink-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">
                  Condition Notes at Pickup
                </label>
                <textarea
                  rows={2}
                  value={pickupConditionNotes}
                  onChange={(e) => setPickupConditionNotes(e.target.value)}
                  placeholder="Scratches, dents, hinge state..."
                  className="rounded-xl border border-ink-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">
                  Accessories Received
                </label>
                <textarea
                  rows={2}
                  value={accessoriesReceived}
                  onChange={(e) => setAccessoriesReceived(e.target.value)}
                  placeholder="Charger, bag, mouse..."
                  className="rounded-xl border border-ink-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Pickup Photos */}
            <div className="border-t border-ink-200 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-700">Pickup Photos</span>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 px-3 text-xs font-semibold text-ink-800 hover:bg-ink-100">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload Photos"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
              {pickupPhotos.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {pickupPhotos.map((url, idx) => (
                    <div
                      key={url}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-ink-200 bg-ink-50"
                    >
                      <Image
                        src={url}
                        alt={`Pickup photo ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="160px"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPickupPhotos((prev) => prev.filter((u) => u !== url))
                        }
                        className="absolute right-1.5 top-1.5 rounded-lg bg-white/90 p-1.5 text-red-600 shadow-sm"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Diagnosis, Parts & Billing */}
          <section className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">
              Internal Diagnosis, Parts &amp; Billing
            </h2>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-ink-700">Diagnosis Notes</label>
              <textarea
                rows={3}
                value={diagnosisNotes}
                onChange={(e) => setDiagnosisNotes(e.target.value)}
                className="rounded-xl border border-ink-200 px-3 py-2 text-sm"
              />
            </div>

            {/* Parts Used */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-700">
                  Parts Used (Total: {formatINR(partsTotal)})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPartsUsed((prev) => [...prev, { name: "", cost: 0 }])
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-ink-200 px-2.5 text-xs font-semibold text-ink-800 hover:bg-ink-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Part</span>
                </button>
              </div>
              {partsUsed.map((part, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={part.name}
                    onChange={(e) =>
                      setPartsUsed((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p))
                      )
                    }
                    placeholder="Part name (e.g. 512GB NVMe SSD)"
                    className="min-h-[44px] flex-1 rounded-xl border border-ink-200 px-3 text-sm"
                  />
                  <input
                    type="number"
                    value={part.cost}
                    onChange={(e) =>
                      setPartsUsed((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, cost: Number(e.target.value) || 0 } : p
                        )
                      )
                    }
                    placeholder="Cost"
                    className="min-h-[44px] w-28 rounded-xl border border-ink-200 px-3 text-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPartsUsed((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink-200 text-red-600 hover:bg-red-50"
                    aria-label="Remove part"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-ink-200 pt-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Quote Amount (₹)</label>
                <input
                  type="number"
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm font-mono"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Final Amount (₹)</label>
                <input
                  type="number"
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-ink-200 px-3 text-sm font-mono"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "" | "cash" | "upi")
                  }
                  className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm"
                >
                  <option value="">Not paid yet</option>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveDetails}
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save Ticket Details</span>
            </button>
          </section>
        </div>

        {/* Right Column (5 cols) */}
        <div className="space-y-6 lg:col-span-5">
          {/* Status Pipeline */}
          <section className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">
              Status Pipeline
            </h2>
            <div className="space-y-3">
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-3 text-sm"
              >
                {ticketStatusValues.map((s) => (
                  <option key={s} value={s}>
                    {TICKET_STATUS_LABELS[s] ?? s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Optional note for history"
                className="min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-ink-700">
                <input
                  type="checkbox"
                  checked={sendStatusEmail}
                  onChange={(e) => setSendStatusEmail(e.target.checked)}
                  className="h-4 w-4 rounded border-ink-300 text-brand-600"
                />
                <span>Send customer email (on Confirmed / Ready)</span>
              </label>
              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={isPending}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-ink-900 px-4 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
              >
                Update Status
              </button>
            </div>

            {/* Quote Approval */}
            <div className="border-t border-ink-200 pt-4 space-y-3">
              <h3 className="text-sm font-semibold text-ink-900">Quote Approval</h3>
              <input
                type="text"
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                placeholder="e.g. Approved on call at 4:10 PM"
                className="min-h-[44px] w-full rounded-xl border border-ink-200 px-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuoteDecision("approved")}
                  disabled={isPending}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Mark Approved</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuoteDecision("declined")}
                  disabled={isPending}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Mark Declined</span>
                </button>
              </div>
              {ticket.quoteApprovedAt && (
                <p className="text-xs text-emerald-700">
                  Approved on {formatIST(ticket.quoteApprovedAt)}
                </p>
              )}
            </div>
          </section>

          {/* Diagnosis Report */}
          <section className="rounded-2xl border border-brand-200 bg-brand-50/40 p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">
              Customer Diagnosis Report
            </h2>
            <div className="space-y-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Findings</label>
                <textarea
                  rows={3}
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  placeholder="What did we find during inspection?"
                  className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ink-700">Recommended Work</label>
                <textarea
                  rows={3}
                  value={recommendedWork}
                  onChange={(e) => setRecommendedWork(e.target.value)}
                  placeholder="Parts to replace / repair steps"
                  className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-ink-700">Est. Cost (₹)</label>
                  <input
                    type="number"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-ink-700">Est. Days</label>
                  <input
                    type="number"
                    value={estimatedDays}
                    onChange={(e) => setEstimatedDays(e.target.value)}
                    placeholder="e.g. 2"
                    className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-3 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleSaveReport}
                  disabled={isPending}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-900 hover:bg-ink-50"
                >
                  Save Report
                </button>
                <button
                  type="button"
                  onClick={handleSendReport}
                  disabled={isPending || !reportToken}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Report</span>
                </button>
              </div>

              {reportUrl && (
                <div className="rounded-xl border border-brand-200 bg-white p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-700">Public Report Link</span>
                    <Link
                      href={`/report/${reportToken}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                  {reportWaLink && (
                    <div className="flex gap-2">
                      <a
                        href={reportWaLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open WhatsApp with Report</span>
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(reportWaLink);
                          setCopiedWa(true);
                          setTimeout(() => setCopiedWa(false), 2000);
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-ink-200 px-3 text-xs font-semibold text-ink-700 hover:bg-ink-50"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copiedWa ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Call Log */}
          <section className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">Call Log</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={callNote}
                onChange={(e) => setCallNote(e.target.value)}
                placeholder="Add call summary..."
                className="min-h-[44px] flex-1 rounded-xl border border-ink-200 px-3 text-sm"
              />
              <button
                type="button"
                onClick={handleAddCallLog}
                disabled={isPending || !callNote.trim()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                Add
              </button>
            </div>
            {callLogs.length === 0 ? (
              <p className="text-xs text-ink-500">No call logs yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {callLogs.map((log) => (
                  <li key={log.id} className="rounded-xl bg-ink-50 p-3 text-sm">
                    <p className="text-ink-900">{log.note}</p>
                    <p className="mt-1 text-xs text-ink-500">{formatIST(log.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Status History */}
          <section className="rounded-2xl border border-ink-200 bg-white p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-ink-900">
              History Timeline
            </h2>
            <ol className="space-y-3 border-l-2 border-brand-200 pl-4">
              {history.map((item) => (
                <li key={item.id} className="text-sm">
                  <div className="font-semibold text-ink-900">
                    {TICKET_STATUS_LABELS[item.toStatus] ?? item.toStatus}
                  </div>
                  {item.note && <p className="text-xs text-ink-600">{item.note}</p>}
                  <p className="text-xs text-ink-400">{formatIST(item.createdAt)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
