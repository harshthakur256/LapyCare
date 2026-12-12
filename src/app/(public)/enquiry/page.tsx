import type { Metadata } from "next";
import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { EnquiryForm } from "./EnquiryForm";

export const metadata: Metadata = {
  title: "Buy, Rent a Laptop or Buy Parts in Mumbai",
  description:
    "Looking for a tested second-hand laptop, short-term rental, or genuine laptop parts in Mumbai, Thane or Navi Mumbai? Tell us your budget and use case.",
  alternates: {
    canonical: `${siteConfig.url}/enquiry`,
  },
};

export default async function EnquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const defaultType =
    params.type === "rent_laptop" || params.type === "buy_parts"
      ? params.type
      : "buy_laptop";

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left editorial context */}
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
            Mumbai &middot; Thane &middot; Navi Mumbai
          </p>
          <h1
            className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl"
            style={{ textWrap: "balance" }}
          >
            Buy a Second-Hand Laptop, Rent, or Order Parts
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            Tell us what you need and your budget. We will call you and match your requirements to our current tested inventory.
          </p>

          <ul className="mt-8 divide-y divide-ink-200 border-y border-ink-200 text-sm">
            <li className="flex items-start gap-3 py-3.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span className="text-ink-700">
                <strong className="text-ink-900">Stress-tested hardware:</strong> Battery, SSD, display, keyboard, and thermals checked before handover.
              </span>
            </li>
            <li className="flex items-start gap-3 py-3.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span className="text-ink-700">
                <strong className="text-ink-900">Honest spec matching:</strong> We recommend only what fits your actual workload and budget.
              </span>
            </li>
            <li className="flex items-start gap-3 py-3.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span className="text-ink-700">
                <strong className="text-ink-900">No advance payment:</strong> Discuss options on call and inspect before paying.
              </span>
            </li>
          </ul>
        </div>

        {/* Right form */}
        <div className="lg:col-span-7">
          <EnquiryForm defaultType={defaultType} />
        </div>
      </div>
    </section>
  );
}
