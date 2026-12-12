import type { Metadata } from "next";
import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { EnquiryForm } from "../enquiry/EnquiryForm";

export const metadata: Metadata = {
  title: "Buy a Second-Hand Laptop in Mumbai with Warranty",
  description:
    "Tested refurbished laptops in Mumbai, Thane and Navi Mumbai. Share your budget and use case for a curated match.",
  alternates: {
    canonical: `${siteConfig.url}/buy-laptop`,
  },
};

export default function BuyLaptopPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
            Mumbai &middot; Thane &middot; Navi Mumbai
          </p>
          <h1
            className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl"
            style={{ textWrap: "balance" }}
          >
            Buy a Second-Hand Laptop
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            Every second-hand laptop we sell is stress-tested at our workshop. Share your budget and use case and we&apos;ll call you with matching options.
          </p>

          <ul className="mt-8 divide-y divide-ink-200 border-y border-ink-200 text-sm">
            <li className="flex items-start gap-3 py-3.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span className="text-ink-700">
                <strong className="text-ink-900">Business-grade models:</strong> ThinkPad, Latitude, EliteBook, and MacBook options.
              </span>
            </li>
            <li className="flex items-start gap-3 py-3.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span className="text-ink-700">
                <strong className="text-ink-900">Upgradeable RAM &amp; SSD:</strong> Custom-tuned to your study, coding, or office needs.
              </span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm defaultType="buy_laptop" />
        </div>
      </div>
    </section>
  );
}
