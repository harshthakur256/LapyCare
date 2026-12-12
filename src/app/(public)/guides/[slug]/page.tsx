import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { GUIDES } from "@/data/guides";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return {};

  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `${siteConfig.url}/guides/${guide.slug}` },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  const otherGuides = GUIDES.filter((g) => g.slug !== guide.slug);
  const articleUrl = `${siteConfig.url}/guides/${guide.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          datePublished: guide.publishedAt,
          author: { "@type": "Organization", name: siteConfig.name },
          publisher: { "@type": "Organization", name: siteConfig.name },
          mainEntityOfPage: articleUrl,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
            { "@type": "ListItem", position: 2, name: "Guides", item: `${siteConfig.url}/guides` },
            { "@type": "ListItem", position: 3, name: guide.title, item: articleUrl },
          ],
        }}
      />

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-ink-500">
          <Link href="/" className="hover:text-brand-700">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/guides" className="hover:text-brand-700">
            Guides
          </Link>{" "}
          / <span className="text-ink-800">{guide.title}</span>
        </nav>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-3 text-base text-ink-600">{guide.description}</p>

        <div className="mt-8 space-y-8 border-t border-ink-200 pt-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-heading text-xl font-bold text-ink-900">
                {sec.heading}
              </h2>
              <div className="mt-2 space-y-3 text-base leading-relaxed text-ink-700">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {sec.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-700">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-brand-200 bg-brand-50 p-6">
          <h2 className="font-heading text-lg font-bold text-ink-900">
            Need a technician to take a look?
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Free pickup in Mumbai, Thane &amp; Navi Mumbai. Written diagnosis before any work starts.
          </p>
          <Link
            href={guide.ctaHref}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <span>{guide.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 border-t border-ink-200 pt-8">
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-ink-500">
            More Guides
          </h3>
          <ul className="mt-3 space-y-2">
            {otherGuides.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guides/${g.slug}`}
                  className="text-base font-medium text-brand-700 hover:underline"
                >
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
      <ConsultationCTA />
    </>
  );
}
