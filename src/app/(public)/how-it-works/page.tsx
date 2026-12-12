import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarCheck,
  PhoneCall,
  SearchCheck,
  ThumbsUp,
  Truck,
  ArrowRight,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export const metadata: Metadata = {
  title: "How LapyCare Works — 5-Step Laptop Repair",
  description:
    "Book a free laptop pickup, get a written diagnosis report before any repair starts, and pay only on delivery in Mumbai, Thane & Navi Mumbai.",
  alternates: { canonical: `${siteConfig.url}/how-it-works` },
};

const STEPS = [
  {
    step: "01",
    title: "Book a Free Pickup",
    description:
      "Submit your address and mobile number in 60 seconds. No advance payment or OTP required.",
    icon: CalendarCheck,
  },
  {
    step: "02",
    title: "Confirm by Call",
    description:
      "Our team calls you to confirm a convenient pickup slot (morning, afternoon, or evening) and note the issue.",
    icon: PhoneCall,
  },
  {
    step: "03",
    title: "Pickup & Diagnose",
    description:
      "We pick up your laptop with a physical condition receipt and inspect it thoroughly at our home workshop.",
    icon: SearchCheck,
  },
  {
    step: "04",
    title: "Approve Written Quote",
    description:
      "You receive a private diagnosis report link via email and WhatsApp with exact findings and cost. Work starts only after your approval.",
    icon: ThumbsUp,
  },
  {
    step: "05",
    title: "Repair & Pay on Delivery",
    description:
      "Once repaired and tested, we deliver your laptop back to your doorstep. You pay on delivery via Cash or UPI.",
    icon: Truck,
  },
];

const FAQS: FaqItem[] = [
  {
    question: "Do I have to pay anything upfront when booking?",
    answer:
      "No. There is zero advance payment. You pay only after your laptop is repaired and delivered back to you.",
  },
  {
    question: "What if I decline the repair quote after diagnosis?",
    answer:
      "No repair work is carried out without your approval, and we return your laptop. Please see our Policies page for pickup/inspection fee details.",
  },
  {
    question: "How long does a typical repair take?",
    answer:
      "Most common issues like SSD/RAM upgrades, battery, keyboard, or screen replacements are completed within 1–2 days after quote approval. Your diagnosis report includes an estimated turnaround.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
            Mumbai &middot; Thane &middot; Navi Mumbai
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            How LapyCare Works
          </h1>
          <p className="mt-3 text-base text-ink-600">
            Built so you never have to guess what is happening with your laptop or pay before seeing a clear diagnosis.
          </p>
        </div>

        <ol className="mt-10 divide-y divide-ink-200 border-y border-ink-200">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.step}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start"
              >
                <div className="flex items-center gap-3 sm:w-48 sm:shrink-0">
                  <Icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <span className="font-mono text-sm font-bold text-brand-700">
                    STEP {item.step}
                  </span>
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-ink-900">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-base text-ink-600">{item.description}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-14">
          <h2 className="font-heading text-2xl font-bold text-ink-900">
            Common Questions
          </h2>
          <div className="mt-5">
            <FaqAccordion items={FAQS} />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-heading text-xl font-bold text-ink-900">
              Ready to get your laptop checked?
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              Free pickup across Mumbai, Thane &amp; Navi Mumbai.
            </p>
          </div>
          <Link
            href="/book-pickup"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-600 px-6 text-base font-semibold text-white hover:bg-brand-700"
          >
            <span>Book Free Pickup</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      <ConsultationCTA />
    </>
  );
}
