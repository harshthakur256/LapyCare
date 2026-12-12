"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle, Info, ArrowRight, Loader2 } from "lucide-react";
import { bookingFormSchema, type BookingFormInput } from "@/lib/validators";
import { checkServicePincode } from "@/lib/pincode";
import { submitPickupBooking } from "./actions";

export function BookingForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [bookedJobCode, setBookedJobCode] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BookingFormInput>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
      landmark: "",
      pincode: "",
      note: "",
      acceptTerms: undefined,
      website: "",
    },
  });

  const pincodeValue = watch("pincode");
  const noteValue = watch("note") ?? "";
  const pincodeCheck = checkServicePincode(pincodeValue);
  const showOutsideAreaNote =
    pincodeValue &&
    pincodeValue.trim().length === 6 &&
    pincodeCheck.validFormat &&
    !pincodeCheck.inServiceArea;

  const onSubmit = (values: BookingFormInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await submitPickupBooking(values);
      if (result.success) {
        setBookedJobCode(result.jobCode);
      } else {
        setServerError(result.error);
      }
    });
  };

  if (bookedJobCode) {
    return (
      <div
        className="border-y border-brand-200 bg-brand-50/50 px-4 py-8 sm:px-6"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink-900">
              Pickup Booked
            </h2>
            <p className="mt-1 text-base text-ink-700">
              We will call you shortly to confirm the pickup.
            </p>
          </div>
        </div>

        <div className="mt-6 border-y border-brand-200 bg-white px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
            Your Job ID
          </p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-ink-900">
            {bookedJobCode}
          </p>
          <p className="mt-2 text-sm text-ink-600">
            Save this Job ID. Use it with your phone number to track your repair at any time.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/track?jobCode=${encodeURIComponent(bookedJobCode)}`}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98]"
          >
            <span>Track My Repair</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-ink-200 bg-white px-5 py-2.5 text-base font-medium text-ink-700 transition-colors hover:bg-ink-50"
          >
            Back to Home
          </Link>
        </div>

        <p className="mt-5 text-sm text-ink-600">
          Not sure about the quote or the laptop?{" "}
          <Link
            href="/free-consultation"
            className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
          >
            Get a free call.
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-8 border-t-2 border-brand-600 bg-ink-50/60 p-5 sm:p-8"
    >
      {/* Honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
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

      {/* Section 01: Contact Details */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            01 / Contact Details
          </span>
          <span className="text-xs text-ink-500">Required</span>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="fullName" className="text-sm font-semibold text-ink-900">
            Full name <span className="text-brand-600">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="e.g. Rohan Deshmukh"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
            {...register("fullName")}
          />
          {errors.fullName && (
            <p id="fullName-error" className="text-sm text-red-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "phone-error" : "phone-help"}
              className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
              {...register("phone")}
            />
            <p id="phone-help" className="text-xs text-ink-500">
              No OTP required. We&apos;ll call you to confirm pickup.
            </p>
            {errors.phone && (
              <p id="phone-error" className="text-sm text-red-600">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-semibold text-ink-900">
              Email <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : "email-help"}
              className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
              {...register("email")}
            />
            <p id="email-help" className="text-xs text-ink-500">
              For booking confirmation &amp; diagnosis report copy.
            </p>
            {errors.email && (
              <p id="email-error" className="text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 02: Pickup Location (Optional) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            02 / Pickup Location
          </span>
          <span className="text-xs text-ink-500">Optional — can confirm on call</span>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="address" className="text-sm font-semibold text-ink-900">
            Full address <span className="font-normal text-ink-500">(optional)</span>
          </label>
          <textarea
            id="address"
            rows={3}
            autoComplete="street-address"
            placeholder="Flat / House No., Building, Locality — or we can discuss it during the confirmation call too."
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "address-error" : undefined}
            className="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
            {...register("address")}
          />
          {errors.address && (
            <p id="address-error" className="text-sm text-red-600">
              {errors.address.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="landmark" className="text-sm font-semibold text-ink-900">
              Landmark <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <input
              id="landmark"
              type="text"
              placeholder="Near station, temple, mall..."
              aria-invalid={Boolean(errors.landmark)}
              className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
              {...register("landmark")}
            />
            {errors.landmark && (
              <p className="text-sm text-red-600">{errors.landmark.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="pincode" className="text-sm font-semibold text-ink-900">
              Pincode <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <input
              id="pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="e.g. 400601"
              aria-invalid={Boolean(errors.pincode)}
              aria-describedby="pincode-help"
              className="min-h-[44px] w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
              {...register("pincode")}
            />
            <p id="pincode-help" className="text-xs text-ink-500">
              Not sure? No problem, we can discuss it on call too.
            </p>
            {errors.pincode && (
              <p className="text-sm text-red-600">{errors.pincode.message}</p>
            )}
            {showOutsideAreaNote && (
              <div className="flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 p-2.5 text-xs text-brand-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <span>
                  This may be outside our pickup area. We&apos;ll confirm on call.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 03: Note & Terms */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-ink-200 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-700">
            03 / Note &amp; Confirmation
          </span>
          <span className="text-xs text-ink-500">Almost done</span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="booking-note" className="text-sm font-semibold text-ink-900">
              Note <span className="font-normal text-ink-500">(optional)</span>
            </label>
            <span className="font-mono text-xs tabular-nums text-ink-500">
              {noteValue.length}/400
            </span>
          </div>
          <textarea
            id="booking-note"
            rows={2}
            maxLength={400}
            placeholder="Anything you'd like to share—laptop model, issue, or preferred call/pickup time..."
            className="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-600 focus:outline-none"
            {...register("note")}
          />
          {errors.note && (
            <p className="text-sm text-red-600">{errors.note.message}</p>
          )}
        </div>

        <div className="border-y border-ink-200 bg-white px-4 py-3.5">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 shrink-0 rounded border-ink-300 text-brand-600 focus:ring-brand-600"
              aria-invalid={Boolean(errors.acceptTerms)}
              {...register("acceptTerms")}
            />
            <span className="text-sm leading-relaxed text-ink-700">
              I agree to the{" "}
              <Link
                href="/policies"
                target="_blank"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
              >
                Terms
              </Link>{" "}
              and the{" "}
              <Link
                href="/policies#privacy"
                target="_blank"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
              >
                Backup and Privacy Notice
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="mt-2 text-sm text-red-600">{errors.acceptTerms.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Booking your pickup...</span>
          </>
        ) : (
          <span>Book Free Pickup</span>
        )}
      </button>
    </form>
  );
}
