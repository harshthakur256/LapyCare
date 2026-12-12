"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, ThumbsUp, AlertCircle } from "lucide-react";
import { approveReportByToken } from "./actions";

export function ApproveReportButton({
  token,
  initialApproved,
}: {
  token: string;
  initialApproved: boolean;
}) {
  const [approved, setApproved] = useState(initialApproved);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleApprove = () => {
    setError(null);
    startTransition(async () => {
      const res = await approveReportByToken(token);
      if (res.success) {
        setApproved(true);
      } else {
        setError(res.error || "Unable to approve right now.");
      }
    });
  };

  if (approved) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold">Repair Approved</p>
          <p className="mt-0.5 text-sm text-emerald-800">
            Thank you! Our technicians have received your approval and will begin the repair.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleApprove}
        disabled={isPending}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Approving repair...</span>
          </>
        ) : (
          <>
            <ThumbsUp className="h-5 w-5" aria-hidden="true" />
            <span>Approve Repair Quote</span>
          </>
        )}
      </button>
    </div>
  );
}
