"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { enquiryFormSchema, type EnquiryFormInput } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { submitEnquiry } from "./actions";

const ENQUIRY_TYPES: Array<{ value: EnquiryFormInput["type"]; label: string }> = [
  { value: "buy_laptop", label: "Buy laptop" },
  { value: "rent_laptop", label: "Rent laptop" },
  { value: "buy_parts", label: "Buy parts" },
];

const BUDGET_RANGES: Array<EnquiryFormInput["budgetRange"]> = [
  "Under ₹15k",
  "₹15k–25k",
  "₹25k–40k",
  "₹40k+",
  "Not sure",
];

const USE_CASES: Array<{ value: EnquiryFormInput["useCase"]; label: string }> = [
  { value: "study", label: "Study" },
  { value: "coding", label: "Coding" },
  { value: "gaming", label: "Gaming" },
  { value: "office", label: "Office" },
  { value: "other", label: "Other" },
];

export function EnquiryForm({
  defaultType = "buy_laptop",
}: {
  defaultType?: "buy_laptop" | "rent_laptop" | "buy_parts";
}) {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EnquiryFormInput>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      type: defaultType,
      budgetRange: "₹15k–25k",
      useCase: "office",
      preferredBrand: "",
      ramStorageNeeds: "",
      notes: "",
      website: "",
    },
  });

  const selectedType = watch("type");
  const selectedBudget = watch("budgetRange");
  const selectedUseCase = watch("useCase");

  const onSubmit = (values: EnquiryFormInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await submitEnquiry(values);
      if (res.success) {
        setSubmitted(true);
      } else {
        setServerError(res.error);
      }
    });
  };

  if (submitted) {
    return (
      <div
        className="border-y border-brand-200 bg-brand-50/50 px-4 py-8 sm:px-6"
        role="status"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink-900">
              Enquiry Received
            </h2>
            <p className="mt-2 text-base text-ink-700">
              Thanks! We&apos;ll call you soon with options that match your needs.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to Home
          </Link>
          <p className="text-sm text-ink-600">
            Not sure about the quote or the laptop?{" "}
            <Link
              href="/free-consultation"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
            >
              Get a free call.
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-8 border-t-2 border-brand-600 bg-ink-50/60 p-5 sm:p-8"
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      )}

      {/* 01 / What are you looking for? */}
      <div className="space-y-4">
        <div className="border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            01 / What You Need
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink-900">
            Enquiry type <span className="text-brand-600">*</span>
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ENQUIRY_TYPES.map((opt) => {
              const active = selectedType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue("type", opt.value, { shouldValidate: true })}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] rounded-xl border px-4 text-sm font-semibold transition-all active:scale-[0.98]",
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-ink-200 bg-white text-ink-800 hover:border-brand-300"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink-900">
            Budget range <span className="text-brand-600">*</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {BUDGET_RANGES.map((b) => {
              const active = selectedBudget === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setValue("budgetRange", b, { shouldValidate: true })}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] rounded-xl border px-3.5 text-sm font-medium transition-all active:scale-[0.98]",
                    active
                      ? "border-brand-600 bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-600"
                      : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
                  )}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink-900">
            Primary use case <span className="text-brand-600">*</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map((u) => {
              const active = selectedUseCase === u.value;
              return (
                <button
                  key={u.value}
                  type="button"
                  onClick={() => setValue("useCase", u.value, { shouldValidate: true })}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] rounded-xl border px-4 text-sm font-medium transition-all active:scale-[0.98]",
                    active
                      ? "border-brand-600 bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-600"
                      : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
                  )}
                >
                  {u.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 02 / Specs & Preferences */}
      <div className="space-y-4">
        <div className="border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            02 / Preferences (Optional)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="preferredBrand" className="text-sm font-semibold text-ink-900">
              Preferred brand
            </label>
            <input
              id="preferredBrand"
              type="text"
              placeholder="Dell, ThinkPad, HP, MacBook..."
              className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
              {...register("preferredBrand")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="ramStorageNeeds" className="text-sm font-semibold text-ink-900">
              RAM / storage needs
            </label>
            <input
              id="ramStorageNeeds"
              type="text"
              placeholder="e.g. 16GB RAM, 512GB SSD"
              className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
              {...register("ramStorageNeeds")}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="notes" className="text-sm font-semibold text-ink-900">
            Notes
          </label>
          <textarea
            id="notes"
            rows={2}
            placeholder="Any specific screen size, battery expectation, rental duration, or part details..."
            className="rounded-xl border border-ink-200 bg-white px-4 py-3 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
            {...register("notes")}
          />
        </div>
      </div>

      {/* 03 / Your Contact */}
      <div className="space-y-4">
        <div className="border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            03 / Your Contact
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-semibold text-ink-900">
              Name <span className="text-brand-600">*</span>
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
              {...register("name")}
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="text-sm font-semibold text-ink-900">
              Phone number <span className="text-brand-600">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              className="min-h-[44px] rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
              {...register("phone")}
            />
            {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Sending enquiry...</span>
          </>
        ) : (
          <span>Request a Callback</span>
        )}
      </button>
    </form>
  );
}
