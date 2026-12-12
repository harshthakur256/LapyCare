import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { siteConfig } from "@/config/site";
import { GUIDES } from "@/data/guides";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export const metadata: Metadata = {
  title: "Laptop Repair & Buying Guides",
  description:
    "Practical guides from LapyCare technicians on checking second-hand laptops, fixing battery drain, and troubleshooting no-power issues.",
  alternates: { canonical: `${siteConfig.url}/guides` },
};

export default function GuidesIndexPage() {
  return (
    <>
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
          Mumbai &middot; Thane &middot; Navi Mumbai
        </p>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          Laptop Care &amp; Buying Guides
        </h1>
        <p className="mt-3 text-base text-ink-600">
          Simple checklists and troubleshooting steps written from 10+ years of workshop experience.
        </p>
      </div>

      <div className="mt-10 divide-y divide-ink-200 border-y border-ink-200">
        {GUIDES.map((guide, i) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group grid grid-cols-1 items-center gap-3 py-6 transition-colors hover:bg-brand-50/40 sm:px-3 md:grid-cols-12 md:gap-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-700 md:col-span-2">
              <span className="font-mono tabular-nums">0{i + 1}</span>
              <span>&middot;</span>
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{guide.readTime}</span>
            </div>
            <div className="md:col-span-8">
              <h2 className="font-heading text-xl font-bold text-ink-900 group-hover:text-brand-700">
                {guide.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                {guide.description}
              </p>
            </div>
            <div className="flex md:col-span-2 md:justify-end">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                <span>Read</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>

    <ConsultationCTA />
    </>
  );
}
