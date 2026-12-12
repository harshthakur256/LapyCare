import type { Metadata } from "next";
import Link from "next/link";
import { Phone, MessageCircle, ArrowDown } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildBusinessWhatsAppLink } from "@/lib/whatsapp";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConsultationForm } from "./ConsultationForm";

export const metadata: Metadata = {
  title: "Free Laptop Repair & Buying Call Consultation",
  description:
    "Not sure what your laptop needs? Request a free 5–10 minute callback from LapyCare technicians for honest repair or buying advice.",
  alternates: {
    canonical: `${siteConfig.url}/free-consultation`,
  },
  openGraph: {
    title: "Free Call Consultation | LapyCare",
    description:
      "Get honest advice on laptop repairs, upgrades, or buying a second-hand laptop—free, with zero obligation.",
    url: `${siteConfig.url}/free-consultation`,
  },
};

const HELP_TOPICS = [
  {
    num: "01",
    title: "What's wrong with my laptop?",
    detail:
      "Describe the symptoms—slow boot, battery drain, black screen, or overheating—and we'll tell you the likely cause and rough cost range before you book.",
  },
  {
    num: "02",
    title: "Which laptop should I buy for my use?",
    detail:
      "Tell us if it's for college, coding, office work, or light editing. We'll help you pick the right CPU, RAM, and SSD specs for your budget.",
  },
  {
    num: "03",
    title: "Should I repair, upgrade, or replace?",
    detail:
      "Sometimes an SSD + RAM upgrade gives an older laptop 3 more years; other times replacing makes more sense. We'll give you an honest answer.",
  },
];

const EXPECT_STEPS = [
  {
    step: "01",
    title: "Submit your number",
    detail: "Pick what you need help with and your preferred call time.",
  },
  {
    step: "02",
    title: "We call you back",
    detail: `Expect ${siteConfig.consultationDurationText} ${siteConfig.consultationCallbackWindow}.`,
  },
  {
    step: "03",
    title: "Honest advice, zero pressure",
    detail: "Decide in your own time whether to book a pickup, buy, or wait.",
  },
];

const CONSULTATION_FAQS: FaqItem[] = [
  {
    question: "Is it really free?",
    answer:
      "Yes, 100% free. There is no consultation fee and no advance payment required.",
  },
  {
    question: "How long does the call take?",
    answer: `Usually ${siteConfig.consultationDurationText}—just enough to understand your issue or requirement and give you clear options.`,
  },
  {
    question: "Do I have to book a repair after the call?",
    answer:
      "No. There is zero obligation to book a pickup or buy anything. Use the advice however you like.",
  },
  {
    question: "When will you call?",
    answer: `We call back ${siteConfig.consultationCallbackWindow} (Hours: ${siteConfig.hours}), or during the morning/afternoon/evening slot you choose.`,
  },
  {
    question: "Can I WhatsApp instead?",
    answer:
      "Yes! If you prefer texting or sending a photo/video of your laptop issue, use the WhatsApp button below anytime.",
  },
];

export default function FreeConsultationPage() {
  const pageUrl = `${siteConfig.url}/free-consultation`;
  const waUrl = buildBusinessWhatsAppLink(
    "Hi LapyCare, I'd like some free advice on my laptop."
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Free Laptop Repair & Buying Call Consultation",
          provider: {
            "@type": "ComputerRepair",
            name: siteConfig.name,
            telephone: siteConfig.phone,
          },
          areaServed: siteConfig.serviceAreas,
          url: pageUrl,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
            { "@type": "ListItem", position: 2, name: "Free Call Consultation", item: pageUrl },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: CONSULTATION_FAQS.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      {/* 1. Editorial Hero */}
      <section className="border-b border-ink-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-xs text-ink-500">
            <Link href="/" className="hover:text-brand-700">
              Home
            </Link>{" "}
            / <span className="text-ink-800">Free Call Consultation</span>
          </nav>

          <h1
            className="mt-4 max-w-3xl font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-5xl lg:leading-[1.12]"
            style={{ textWrap: "balance" }}
          >
            Not sure what your laptop needs? Talk to us, free.
          </h1>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-ink-600 sm:text-lg">
            Leave your number and we&apos;ll call you back for {siteConfig.consultationDurationText} to advise honestly on repairs, upgrades, or buying a laptop—with no obligation.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#consultation-form"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-600 px-6 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98]"
            >
              <span>Request a Free Callback</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={`tel:${siteConfig.phone}`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-ink-200 bg-white px-5 text-base font-semibold text-ink-900 hover:bg-ink-50"
            >
              <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. What we can help with (3 hairline-divided editorial columns, no cards) */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-14">
        <h2 className="font-heading text-2xl font-bold text-ink-900">
          What we can help with
        </h2>
        <div className="mt-6 grid grid-cols-1 divide-y divide-ink-200 border-y border-ink-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          {HELP_TOPICS.map((item) => (
            <div
              key={item.num}
              className="py-6 md:px-6 md:first:pl-0 md:last:pr-0"
            >
              <span className="font-mono text-xs font-bold tabular-nums text-brand-700">
                {item.num}
              </span>
              <h3 className="mt-2 font-heading text-lg font-bold text-ink-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The Form */}
      <section
        id="consultation-form"
        className="border-y border-ink-200 bg-ink-50/60 py-12 lg:py-16"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-heading text-2xl font-bold text-ink-900 sm:text-3xl">
            Request your free callback
          </h2>
          <p className="mt-2 mb-6 text-base text-ink-600">
            Takes 30 seconds. No OTP required.
          </p>
          <ConsultationForm />
        </div>
      </section>

      {/* 4. What to expect (3 steps on connected rail) */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-14">
        <h2 className="font-heading text-2xl font-bold text-ink-900">
          What to expect
        </h2>
        <ol className="mt-8 grid grid-cols-1 gap-8 border-l-2 border-brand-200 pl-6 md:grid-cols-3 md:gap-6 md:border-l-0 md:border-t-2 md:pl-0 md:pt-8">
          {EXPECT_STEPS.map((s) => (
            <li key={s.step}>
              <span className="font-mono text-xs font-bold tabular-nums text-brand-700">
                STEP {s.step}
              </span>
              <h3 className="mt-2 font-heading text-lg font-bold text-ink-900">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                {s.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. FAQ + 6. Direct Call / WhatsApp alternative */}
      <section className="border-t border-ink-200 bg-ink-50/50 py-12 lg:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-10">
          <div>
            <h2 className="font-heading text-2xl font-bold text-ink-900">
              Frequently asked questions
            </h2>
            <div className="mt-5">
              <FaqAccordion items={CONSULTATION_FAQS} />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-ink-200 pt-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-lg font-bold text-ink-900">
                Prefer to reach out directly?
              </h2>
              <p className="text-sm text-ink-600">
                Call or WhatsApp us during working hours ({siteConfig.hours}).
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`tel:${siteConfig.phone}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-900 hover:bg-ink-50"
              >
                <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" />
                <span>Call {siteConfig.phone}</span>
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
