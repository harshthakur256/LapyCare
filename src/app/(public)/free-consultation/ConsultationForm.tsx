"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  MessageCircle,
  ArrowRight,
  Clock,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildBusinessWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import {
  consultationFormSchema,
  type ConsultationFormInput,
} from "@/lib/validators";
import { submitConsultation } from "./actions";

const TOPICS: Array<{ value: ConsultationFormInput["topic"]; label: string }> = [
  { value: "repair_advice", label: "My laptop has a problem (repair advice)" },
  { value: "buy_advice", label: "I want to buy a laptop" },
  { value: "rent_advice", label: "I want to rent a laptop" },
  { value: "parts_advice", label: "I need a part or upgrade" },
  { value: "other", label: "Something else" },
];

const CALL_TIMES: Array<{
  value: ConsultationFormInput["preferredCallTime"];
  label: string;
}> = [
  { value: "asap", label: "As soon as possible" },
  { value: "morning", label: "Morning (10–1)" },
  { value: "afternoon", label: "Afternoon (1–5)" },
  { value: "evening", label: "Evening (5–8)" },
];

const NOTE_PLACEHOLDERS: Record<ConsultationFormInput["topic"], string> = {
  repair_advice: "Tell us the problem in a line (e.g. screen flickering, won't turn on)",
  buy_advice: "Budget and what you'll use it for (e.g. coding, college, Tally)",
  rent_advice: "How many laptops and for how long?",
  parts_advice: "Laptop model and the part or upgrade you need",
  other: "Briefly tell us how we can help",
};

export function ConsultationForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ConsultationFormInput>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      topic: "repair_advice",
      preferredCallTime: "asap",
      note: "",
      website: "",
    },
  });

  const selectedTopic = watch("topic");
  const selectedCallTime = watch("preferredCallTime");
  const noteValue = watch("note") ?? "";
  const waUrl = buildBusinessWhatsAppLink(
    "Hi LapyCare, I just requested a free consultation and would like to chat."
  );

  const onSubmit = (values: ConsultationFormInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await submitConsultation(values);
      if (res.success) {
        setSubmittedName(res.name);
      } else {
        setServerError(res.error);
      }
    });
  };

  if (submittedName) {
    return (
      <div
        className="border-y border-brand-200 bg-brand-50/50 py-8 px-4 sm:px-6"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink-900">
              Thanks {submittedName}!
            </h2>
            <p className="mt-2 text-base text-ink-700">
              We&apos;ll call you back {siteConfig.consultationCallbackWindow}.
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-brand-200 pt-5">
          <p className="text-sm font-semibold text-ink-900">
            Prefer to talk right now?
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={`tel:${siteConfig.phone}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Us</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-200 bg-white px-5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <Link
              href="/book-pickup"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-semibold text-ink-700 hover:text-brand-700"
            >
              <span>Or book a free pickup</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-8 border-t-2 border-brand-600 bg-white p-5 sm:p-8"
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

      {/* 01 / Topic */}
      <div className="space-y-3">
        <div className="border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            01 / What Do You Need Help With?
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {TOPICS.map((t) => {
            const active = selectedTopic === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => setValue("topic", t.value, { shouldValidate: true })}
                aria-pressed={active}
                className={cn(
                  "flex min-h-[44px] items-center rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-all active:scale-[0.98]",
                  active
                    ? "border-brand-600 bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-600"
                    : "border-ink-200 bg-white text-ink-800 hover:border-brand-300"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {errors.topic && <p className="text-sm text-red-600">{errors.topic.message}</p>}
      </div>

      {/* 02 / Preferred Time & Note */}
      <div className="space-y-4">
        <div className="border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            02 / Call Timing &amp; Note
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink-900">Preferred call time</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CALL_TIMES.map((ct) => {
              const active = selectedCallTime === ct.value;
              return (
                <button
                  key={ct.value}
                  type="button"
                  onClick={() =>
                    setValue("preferredCallTime", ct.value, { shouldValidate: true })
                  }
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-all active:scale-[0.98] sm:text-sm",
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-ink-200 bg-white text-ink-800 hover:border-brand-300"
                  )}
                >
                  {ct.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="consult-note" className="text-sm font-semibold text-ink-900">
              Short note <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <span className="font-mono text-xs tabular-nums text-ink-500">
              {noteValue.length}/300
            </span>
          </div>
          <textarea
            id="consult-note"
            rows={2}
            maxLength={300}
            placeholder={NOTE_PLACEHOLDERS[selectedTopic] ?? NOTE_PLACEHOLDERS.other}
            className="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
            {...register("note")}
          />
          {errors.note && <p className="text-sm text-red-600">{errors.note.message}</p>}
        </div>
      </div>

      {/* 03 / Contact */}
      <div className="space-y-4">
        <div className="border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            03 / Your Contact
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="consult-name" className="text-sm font-semibold text-ink-900">
              Name <span className="text-brand-600">*</span>
            </label>
            <input
              id="consult-name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              aria-invalid={Boolean(errors.name)}
              className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
              {...register("name")}
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="consult-phone" className="text-sm font-semibold text-ink-900">
              Phone number <span className="text-brand-600">*</span>
            </label>
            <input
              id="consult-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              aria-invalid={Boolean(errors.phone)}
              className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 focus:border-brand-600 focus:outline-none"
              {...register("phone")}
            />
            {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-ink-500">
        <Clock className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
        <span>
          Calls happen during working hours ({siteConfig.hours}). Zero obligation.
        </span>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
      >
        {isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Requesting callback...</span>
          </>
        ) : (
          <span>Request Free Callback</span>
        )}
      </button>
    </form>
  );
}
