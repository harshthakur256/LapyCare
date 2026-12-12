import Link from "next/link";
import { MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export type CityPageData = {
  city: string;
  slug: string;
  h1: string;
  intro: string;
  localities: string[];
  landmarksNote: string;
  pickupNotes: string;
  commonIssues: Array<{ title: string; detail: string }>;
  faqs: FaqItem[];
  otherCities: Array<{ name: string; href: string }>;
};

export function CityLandingView({ data }: { data: CityPageData }) {
  const pageUrl = `${siteConfig.url}/${data.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `Laptop Repair in ${data.city}`,
          provider: {
            "@type": "ComputerRepair",
            name: siteConfig.name,
            telephone: siteConfig.phone,
          },
          areaServed: data.city,
          url: pageUrl,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
            { "@type": "ListItem", position: 2, name: `Laptop Repair ${data.city}`, item: pageUrl },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: data.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-ink-500">
          <Link href="/" className="hover:text-brand-700">
            Home
          </Link>{" "}
          / <span className="text-ink-800">Laptop Repair {data.city}</span>
        </nav>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          {data.h1}
        </h1>
        <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-ink-600">
          {data.intro}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/book-pickup"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-600 px-6 text-base font-semibold text-white hover:bg-brand-700"
          >
            <span>Book Free Pickup in {data.city}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/enquiry?type=buy_laptop"
            className="inline-flex min-h-[48px] items-center rounded-xl border border-ink-200 bg-white px-5 text-base font-semibold text-ink-800 hover:bg-ink-50"
          >
            Buy Second-Hand Laptop
          </Link>
        </div>

        {/* Localities */}
        <div className="mt-12 rounded-2xl border border-ink-200 bg-ink-50/70 p-6">
          <div className="flex items-center gap-2 text-brand-700">
            <MapPin className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-ink-900">
              {data.city} Localities We Serve
            </h2>
          </div>
          <p className="mt-2 text-sm text-ink-600">{data.landmarksNote}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {data.localities.map((loc) => (
              <span
                key={loc}
                className="rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-medium text-ink-800"
              >
                {loc}
              </span>
            ))}
          </div>
        </div>

        {/* How Pickup Works in City */}
        <div className="mt-10 rounded-2xl border border-brand-200 bg-brand-50/40 p-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            How Pickup &amp; Delivery Works in {data.city}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-700">
            {data.pickupNotes}
          </p>
        </div>

        {/* Common Issues */}
        <div className="mt-12">
          <h2 className="font-heading text-2xl font-bold text-ink-900">
            Common Repairs in {data.city}
          </h2>
          <div className="mt-5 divide-y divide-ink-200 border-y border-ink-200">
            {data.commonIssues.map((issue) => (
              <div
                key={issue.title}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <div className="flex items-center gap-2 sm:col-span-5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                  <h3 className="font-heading text-base font-bold text-ink-900">
                    {issue.title}
                  </h3>
                </div>
                <p className="text-sm text-ink-600 sm:col-span-7">{issue.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-12">
          <h2 className="font-heading text-2xl font-bold text-ink-900">
            {data.city} Laptop Repair FAQs
          </h2>
          <div className="mt-5">
            <FaqAccordion items={data.faqs} />
          </div>
        </div>

        {/* Internal links */}
        <div className="mt-12 border-t border-ink-200 pt-8">
          <p className="text-sm font-semibold text-ink-700">
            Also serving nearby areas:
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {data.otherCities.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-800 hover:border-brand-300 hover:text-brand-700"
              >
                Laptop Repair in {c.name}
              </Link>
            ))}
            <Link
              href="/guides"
              className="inline-flex min-h-[40px] items-center rounded-xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-800 hover:border-brand-300 hover:text-brand-700"
            >
              Laptop Care Guides
            </Link>
          </div>
        </div>
      </section>
      <ConsultationCTA />
    </>
  );
}
