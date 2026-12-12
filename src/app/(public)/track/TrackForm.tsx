"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Search,
  AlertCircle,
  CheckCircle2,
  Circle,
  FileText,
  Loader2,
  XCircle,
} from "lucide-react";
import { trackFormSchema, type TrackFormInput } from "@/lib/validators";
import { TICKET_STATUS_LABELS } from "@/lib/utils";
import { lookupTicketStatus, type TrackResult } from "./actions";

const PIPELINE_STEPS = [
  { key: "booked", label: "Booked" },
  { key: "confirmed", label: "Pickup Confirmed" },
  { key: "picked_up", label: "Picked Up" },
  { key: "diagnosed", label: "Diagnosed" },
  { key: "quote_sent", label: "Quote Sent" },
  { key: "approved", label: "Approved" },
  { key: "repairing", label: "Repairing" },
  { key: "ready", label: "Ready for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export function TrackForm({ initialJobCode = "" }: { initialJobCode?: string }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<TrackResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackFormInput>({
    resolver: zodResolver(trackFormSchema),
    defaultValues: {
      jobCode: initialJobCode,
      phone: "",
    },
  });

  const onSubmit = (values: TrackFormInput) => {
    startTransition(async () => {
      const res = await lookupTicketStatus(values);
      setResult(res);
    });
  };

  const currentStepIdx =
    result && result.found
      ? PIPELINE_STEPS.findIndex((s) => s.key === result.status)
      : -1;

  const isTerminalNegative =
    result && result.found && (result.status === "declined" || result.status === "cancelled");

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="border-t border-ink-200 pt-6"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="jobCode" className="text-sm font-semibold text-ink-900">
              Job ID <span className="text-brand-600">*</span>
            </label>
            <input
              id="jobCode"
              type="text"
              placeholder="e.g. LC-2612-0001"
              className="min-h-[44px] w-full rounded-xl border border-ink-200 px-4 py-2.5 font-mono text-base uppercase text-ink-900 placeholder:normal-case placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
              {...register("jobCode")}
            />
            {errors.jobCode && (
              <p className="text-sm text-red-600">{errors.jobCode.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="text-sm font-semibold text-ink-900">
              Phone number <span className="text-brand-600">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              placeholder="10-digit mobile number"
              className="min-h-[44px] w-full rounded-xl border border-ink-200 px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-sm text-red-600">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Checking status...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Check Status</span>
            </>
          )}
        </button>
      </form>

      {result && !result.found && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">{result.error}</p>
            <p className="mt-1 text-red-700">
              Double-check your Job ID and the 10-digit mobile number used during booking.
            </p>
          </div>
        </div>
      )}

      {result && result.found && (
        <div className="border-y border-ink-200 py-6">
          <div className="flex flex-col justify-between gap-4 border-b border-ink-200 pb-5 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Repair Status
              </span>
              <h2 className="mt-1 font-mono text-2xl font-bold text-ink-900">
                {result.jobCode}
              </h2>
              <p className="text-sm text-ink-600">{result.deviceLabel}</p>
            </div>
            <div className="sm:text-right">
              <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-sm font-semibold text-brand-800">
                {TICKET_STATUS_LABELS[result.status] ?? result.status}
              </span>
              <p className="mt-1.5 text-xs text-ink-500">
                Last updated: {result.updatedAt}
              </p>
            </div>
          </div>

          {result.reportToken && (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/70 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <span className="text-sm font-medium text-ink-900">
                  Your written diagnosis report is ready.
                </span>
              </div>
              <Link
                href={`/report/${result.reportToken}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
              >
                View Diagnosis Report
              </Link>
            </div>
          )}

          {isTerminalNegative ? (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-ink-200 bg-ink-50 p-4 text-sm text-ink-700">
              <XCircle className="h-5 w-5 shrink-0 text-ink-500" aria-hidden="true" />
              <span>
                This ticket is marked as{" "}
                <strong>{TICKET_STATUS_LABELS[result.status] ?? result.status}</strong>.
                Please call us if you have any questions.
              </span>
            </div>
          ) : (
            <ol className="mt-6 space-y-3">
              {PIPELINE_STEPS.map((step, idx) => {
                const completed = currentStepIdx >= idx;
                const isCurrent = currentStepIdx === idx;
                return (
                  <li key={step.key} className="flex items-center gap-3">
                    {completed ? (
                      <CheckCircle2
                        className={`h-5 w-5 shrink-0 ${
                          isCurrent ? "text-brand-600" : "text-emerald-600"
                        }`}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-ink-300" aria-hidden="true" />
                    )}
                    <span
                      className={`text-sm ${
                        isCurrent
                          ? "font-bold text-ink-900"
                          : completed
                          ? "font-medium text-ink-800"
                          : "text-ink-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
