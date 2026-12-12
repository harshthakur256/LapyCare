import type { Metadata } from "next";
import Link from "next/link";
import { foundersCopy, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About LapyCare — Laptop Repair & Refurbished Workshop",
  description:
    "Learn about LapyCare in Mumbai, Thane & Navi Mumbai. Over 10 years of experience in laptop repair and tested refurbished laptops.",
  alternates: { canonical: `${siteConfig.url}/about` },
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
        {siteConfig.experienceYears}+ Years Experience
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
        {foundersCopy.headline}
      </h1>
      <p className="mt-3 text-lg text-ink-600">{foundersCopy.subheadline}</p>

      <div className="mt-8 space-y-5 text-base leading-relaxed text-ink-700">
        {foundersCopy.storyParagraphs.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 divide-y divide-ink-200 border-y border-ink-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="py-5 sm:pr-6">
          <p className="font-mono text-xs font-bold text-brand-700">01</p>
          <h2 className="mt-2 font-heading text-base font-bold text-ink-900">
            10+ Years Hands-On
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Experience across Windows laptops, MacBooks, desktops, and component upgrades.
          </p>
        </div>
        <div className="py-5 sm:px-6">
          <p className="font-mono text-xs font-bold text-brand-700">02</p>
          <h2 className="mt-2 font-heading text-base font-bold text-ink-900">
            Written Diagnosis First
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            You see the exact findings and quote before approving a single rupee of work.
          </p>
        </div>
        <div className="py-5 sm:pl-6">
          <p className="font-mono text-xs font-bold text-brand-700">03</p>
          <h2 className="mt-2 font-heading text-base font-bold text-ink-900">
            Direct Accountability
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            You speak directly with the technicians repairing and testing your device.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/book-pickup"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand-600 px-6 text-base font-semibold text-white hover:bg-brand-700"
        >
          Book a Free Pickup
        </Link>
        <Link
          href="/contact"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-ink-200 bg-white px-6 text-base font-semibold text-ink-800 hover:bg-ink-50"
        >
          Contact Us
        </Link>
      </div>
    </section>
  );
}
