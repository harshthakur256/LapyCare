import type { Metadata } from "next";
import { ShieldCheck, Truck, FileText, IndianRupee } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BookingForm } from "./BookingForm";

export const metadata: Metadata = {
  title: "Book a Free Laptop Repair Pickup",
  description:
    "Book a doorstep laptop repair pickup in Mumbai, Thane or Navi Mumbai. Zero advance payment, written diagnosis report, pay only after repair.",
  alternates: {
    canonical: `${siteConfig.url}/book-pickup`,
  },
};

export default function BookPickupPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left info column */}
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
            Mumbai &middot; Thane &middot; Navi Mumbai
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            Book a Free Laptop Pickup
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            Leave your name, phone number, and optional pickup details. Zero advance payment—we call to confirm your slot, inspect your laptop, and send a written diagnosis report before any repair begins.
          </p>

          <ul className="mt-8 space-y-4 border-t border-ink-200 pt-6">
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink-900">Doorstep pickup &amp; delivery</p>
                <p className="text-sm text-ink-600">Scheduled at your convenience across Mumbai, Thane &amp; Navi Mumbai.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink-900">Written diagnosis report</p>
                <p className="text-sm text-ink-600">See exact findings and quote before you approve any work.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <IndianRupee className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink-900">Pay only on delivery</p>
                <p className="text-sm text-ink-600">Cash or UPI after your laptop is repaired and tested.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink-900">Your data stays private</p>
                <p className="text-sm text-ink-600">We never access personal files; please back up important data before pickup.</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Right form column */}
        <div className="lg:col-span-7">
          <BookingForm />
        </div>
      </div>
    </section>
  );
}
