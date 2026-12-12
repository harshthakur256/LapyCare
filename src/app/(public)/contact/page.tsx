import type { Metadata } from "next";
import { Phone, MessageCircle, Mail, MapPin, Clock, ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildBusinessWhatsAppLink } from "@/lib/whatsapp";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export const metadata: Metadata = {
  title: "Contact LapyCare — Mumbai, Thane & Navi Mumbai",
  description:
    "Call or WhatsApp LapyCare for laptop repair pickup, second-hand laptops, or rentals in Mumbai, Thane and Navi Mumbai.",
  alternates: { canonical: `${siteConfig.url}/contact` },
};

export default function ContactPage() {
  const waUrl = buildBusinessWhatsAppLink(
    "Hi LapyCare, I would like to enquire about laptop repair / buying a laptop."
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ComputerRepair",
          name: siteConfig.name,
          url: siteConfig.url,
          telephone: siteConfig.phone,
          email: siteConfig.email,
          areaServed: siteConfig.serviceAreas,
          openingHours: siteConfig.hours,
          sameAs: [
            siteConfig.social.instagram,
            siteConfig.social.youtube,
            siteConfig.social.googleBusinessProfile,
          ].filter(Boolean),
        }}
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          Contact LapyCare
        </h1>
        <p className="mt-3 text-base text-ink-600">
          Have a quick question about a repair, second-hand laptop, or pickup area? Call or message us directly.
        </p>

        <div className="mt-8 grid grid-cols-1 divide-y divide-ink-200 border-y border-ink-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <a
            href={`tel:${siteConfig.phone}`}
            className="flex items-center gap-4 py-6 transition-colors hover:bg-ink-50/60 sm:pr-6"
          >
            <Phone className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Call Us
              </p>
              <p className="mt-0.5 font-heading text-lg font-bold text-ink-900">
                {siteConfig.phone}
              </p>
            </div>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 py-6 transition-colors hover:bg-brand-50/40 sm:pl-6"
          >
            <MessageCircle className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                WhatsApp
              </p>
              <p className="mt-0.5 font-heading text-lg font-bold text-ink-900">
                Message on WhatsApp
              </p>
            </div>
          </a>
        </div>

        <dl className="mt-8 divide-y divide-ink-200 border-b border-ink-200">
          <div className="flex items-start gap-3 py-4">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <dt className="text-xs font-semibold uppercase text-ink-500">Email</dt>
              <dd>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-base font-medium text-ink-900 hover:text-brand-700"
                >
                  {siteConfig.email}
                </a>
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3 py-4">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <dt className="text-xs font-semibold uppercase text-ink-500">Service Areas</dt>
              <dd className="text-base text-ink-900">
                {siteConfig.serviceAreas.join(", ")} (Service base: {siteConfig.address})
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3 py-4">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <dt className="text-xs font-semibold uppercase text-ink-500">Hours</dt>
              <dd className="text-base text-ink-900">{siteConfig.hours}</dd>
            </div>
          </div>

          {siteConfig.social.googleBusinessProfile && (
            <div className="py-4">
              <a
                href={siteConfig.social.googleBusinessProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
              >
                <span>View Google Business Profile</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          )}
        </dl>
      </section>

      <ConsultationCTA />
    </>
  );
}
