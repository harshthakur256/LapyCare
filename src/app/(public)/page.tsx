import type { Metadata } from "next";
import Link from "next/link";
import {
  Monitor,
  BatteryCharging,
  Keyboard,
  Gauge,
  Power,
  Thermometer,
  HardDrive,
  DatabaseBackup,
  Laptop,
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export const metadata: Metadata = {
  title: "LapyCare — Laptop Repair with Free Pickup in Mumbai, Thane & Navi Mumbai",
  description:
    "Laptop not working? LapyCare picks it up, sends a written diagnosis report, and you pay only on delivery. Serving Mumbai, Thane & Navi Mumbai.",
  alternates: {
    canonical: siteConfig.url,
  },
};

const TRUST_LEDGER = [
  {
    num: "01",
    title: "Detailed Diagnosis Report",
    description:
      "You receive a written report link with exact findings and recommended work before any repair starts.",
  },
  {
    num: "02",
    title: "No Advance Payment",
    description:
      "Book a pickup with zero upfront fee. We only charge after you approve the quote and the repair is done.",
  },
  {
    num: "03",
    title: "Pay on Delivery",
    description:
      "Inspect your repaired laptop at delivery and pay by Cash or UPI.",
  },
  {
    num: "04",
    title: "Warranty on Repairs",
    description: `Repaired parts carry warranty coverage, backed by ${siteConfig.experienceYears}+ years of hands-on technician experience.`,
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Book", desc: "Enter your address & phone in 60 seconds." },
  { step: "02", title: "Confirm by call", desc: "We call to lock in your pickup slot." },
  { step: "03", title: "Pickup & diagnose", desc: "Free pickup & thorough workshop check." },
  { step: "04", title: "Approve quote", desc: "Review your written diagnosis report." },
  { step: "05", title: "Repair & deliver", desc: "Fixed, tested, and paid on delivery." },
];

const SERVICES = [
  {
    title: "Laptop & Desktop Repair",
    description:
      "Hardware, motherboard, display, keyboard, and OS repairs with free pickup across Mumbai, Thane & Navi Mumbai.",
    href: "/book-pickup",
    cta: "Book free pickup",
  },
  {
    title: "Second-Hand Laptops",
    description:
      "Stress-tested refurbished business laptops matched to your budget and use case.",
    href: "/enquiry?type=buy_laptop",
    cta: "Enquire to buy",
  },
  {
    title: "Laptop Rental",
    description:
      "Short-term and monthly laptop rentals for students, remote work, and projects.",
    href: "/enquiry?type=rent_laptop",
    cta: "Request rental",
  },
  {
    title: "Genuine Parts & Upgrades",
    description:
      "NVMe SSD upgrades, RAM expansion, batteries, chargers, and replacement keyboards.",
    href: "/enquiry?type=buy_parts",
    cta: "Enquire for parts",
  },
];

const COMMON_ISSUES = [
  { label: "Cracked or dim screen", icon: Monitor },
  { label: "Battery draining fast", icon: BatteryCharging },
  { label: "Keyboard keys not working", icon: Keyboard },
  { label: "Slow performance / SSD upgrade", icon: Gauge },
  { label: "No power / charging port issue", icon: Power },
  { label: "Overheating & fan noise", icon: Thermometer },
  { label: "Windows / OS & driver issues", icon: HardDrive },
  { label: "Data recovery & backup", icon: DatabaseBackup },
  { label: "MacBook repair & upgrades", icon: Laptop },
];

const HOME_FAQS: FaqItem[] = [
  {
    question: "How does LapyCare's free pickup and pay-on-delivery work?",
    answer:
      "Book a pickup online with no advance payment. We call to confirm a slot, pick up your laptop with a physical condition receipt, diagnose it, and send a written diagnosis report + quote. Repair starts only after your approval, and you pay via Cash or UPI when we deliver it back.",
  },
  {
    question: "Which areas in Mumbai do you cover?",
    answer:
      "We cover Mumbai, Thane, and Navi Mumbai. If you are unsure whether your pincode is covered, enter it on the booking form or just leave it blank—we will confirm on call.",
  },
  {
    question: "Is my personal data safe during repair?",
    answer:
      "Yes. We do not access personal files. However, we always recommend backing up important data before pickup, as hardware or storage failures can affect data.",
  },
  {
    question: "Do you sell second-hand laptops with warranty?",
    answer:
      "Yes. Share your budget and use case on our enquiry form and we will call you with tested refurbished options from our workshop inventory.",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ComputerRepair",
          name: siteConfig.name,
          url: siteConfig.url,
          telephone: siteConfig.phone,
          areaServed: siteConfig.serviceAreas,
          openingHours: siteConfig.hours,
          sameAs: [
            siteConfig.social.instagram,
            siteConfig.social.youtube,
            siteConfig.social.googleBusinessProfile,
          ].filter(Boolean),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />

      {/* 1. Asymmetric 2D Editorial Hero */}
      <section className="border-b border-ink-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left content (7 cols) */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Mumbai &middot; Thane &middot; Navi Mumbai
              </p>

              <h1
                className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-5xl lg:leading-[1.1]"
                style={{ textWrap: "balance" }}
              >
                Laptop not working? We pick it up, fix it, and you pay only on delivery.
              </h1>

              <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-ink-600 sm:text-lg">
                Over {siteConfig.experienceYears} years of hands-on laptop and desktop repair experience. Get a written diagnosis report before any work begins—zero advance payment.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/book-pickup"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98]"
                >
                  <span>Book a Free Pickup</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/enquiry?type=buy_laptop"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-ink-300 bg-white px-6 py-3 text-base font-semibold text-ink-900 transition-colors hover:bg-ink-50 active:scale-[0.98]"
                >
                  Buy a Laptop
                </Link>
                <Link
                  href="/free-consultation"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-brand-200 bg-brand-50 px-5 py-3 text-base font-semibold text-brand-700 transition-colors hover:bg-brand-100 active:scale-[0.98]"
                >
                  Free Call Consultation
                </Link>
              </div>

              {/* Clean typographic trust strip */}
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ink-200 pt-5 text-sm text-ink-700">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  10+ Years Experience
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Written Diagnosis First
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  Cash or UPI on Delivery
                </span>
              </div>
            </div>

            {/* Right 2D architectural schematic illustration (5 cols, zero card-box clutter) */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl bg-brand-50/70 p-6 sm:p-8">
                <svg
                  viewBox="0 0 400 320"
                  className="h-auto w-full"
                  role="img"
                  aria-label="2D technical illustration of laptop diagnostics and doorstep pickup"
                >
                  {/* Subtle 2D architectural grid */}
                  <defs>
                    <pattern id="grid2d" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="#FED7AA"
                        strokeWidth="0.75"
                      />
                    </pattern>
                  </defs>
                  <rect width="400" height="320" fill="url(#grid2d)" rx="12" />

                  {/* Decorative geometric orange accent */}
                  <circle cx="318" cy="76" r="46" fill="#FFEDD5" />
                  <circle cx="88" cy="244" r="28" fill="#FED7AA" opacity="0.65" />

                  {/* Laptop screen */}
                  <rect
                    x="64"
                    y="56"
                    width="272"
                    height="168"
                    rx="14"
                    fill="#FFFFFF"
                    stroke="#111827"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="80"
                    y="72"
                    width="240"
                    height="136"
                    rx="6"
                    fill="#FFF7ED"
                    stroke="#FDBA74"
                    strokeWidth="1.2"
                  />

                  {/* Diagnostic waveform inside screen */}
                  <path
                    d="M 96 146 L 132 146 L 148 112 L 168 176 L 190 124 L 208 146 L 304 146"
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Screen header bar */}
                  <circle cx="96" cy="88" r="3.5" fill="#EA580C" />
                  <circle cx="108" cy="88" r="3.5" fill="#FDBA74" />
                  <circle cx="120" cy="88" r="3.5" fill="#E5E7EB" />
                  <line x1="96" y1="100" x2="220" y2="100" stroke="#E5E7EB" strokeWidth="1.5" />

                  {/* Laptop base */}
                  <path
                    d="M 38 228 L 362 228 L 350 246 C 347 250 342 252 336 252 L 64 252 C 58 252 53 250 50 246 Z"
                    fill="#111827"
                  />
                  <rect x="166" y="233" width="68" height="5" rx="2.5" fill="#FB923C" />

                  {/* Bottom crisp caption line */}
                  <text
                    x="200"
                    y="290"
                    textAnchor="middle"
                    fill="#9A3412"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    PICKUP &rarr; WRITTEN REPORT &rarr; PAY ON DELIVERY
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Points — Editorial Ledger (No card blocks) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
              Why Mumbai trusts LapyCare
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-600">
              Experienced technicians ({siteConfig.experienceYears}+ years) with a repair process built around written clarity and zero upfront risk.
            </p>
            <Link
              href="/about"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              <span>About our workshop</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-ink-200 border-y border-ink-200 lg:col-span-8">
            {TRUST_LEDGER.map((item) => (
              <div
                key={item.num}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <span className="font-mono text-sm font-bold tabular-nums text-brand-700 sm:col-span-2">
                  {item.num}
                </span>
                <h3 className="font-heading text-lg font-bold text-ink-900 sm:col-span-4">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-600 sm:col-span-6">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works — Connected Horizontal Process Rail (No cards) */}
      <section className="border-y border-ink-200 bg-ink-50/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                How it works
              </h2>
              <p className="mt-2 text-base text-ink-600">
                Five clear steps from doorstep pickup to delivery.
              </p>
            </div>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              <span>Full process details</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-8 border-l-2 border-brand-200 pl-6 lg:grid-cols-5 lg:gap-6 lg:border-l-0 lg:border-t-2 lg:pl-0 lg:pt-8">
            {HOW_IT_WORKS.map((item) => (
              <li key={item.step} className="relative">
                <span className="font-mono text-xs font-bold tabular-nums tracking-wider text-brand-700">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-ink-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Services — Clean Interactive Row List (No card grid) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Services we offer
        </h2>
        <p className="mt-2 text-base text-ink-600">
          Select a service to book a pickup or submit a quick enquiry.
        </p>

        <div className="mt-8 divide-y divide-ink-200 border-y border-ink-200">
          {SERVICES.map((svc) => (
            <Link
              key={svc.title}
              href={svc.href}
              className="group grid grid-cols-1 items-center gap-3 py-6 transition-colors hover:bg-brand-50/40 sm:px-4 md:grid-cols-12 md:gap-6"
            >
              <h3 className="font-heading text-xl font-bold text-ink-900 group-hover:text-brand-700 md:col-span-4">
                {svc.title}
              </h3>
              <p className="text-sm leading-relaxed text-ink-600 md:col-span-5">
                {svc.description}
              </p>
              <div className="flex items-center md:col-span-3 md:justify-end">
                <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand-700">
                  <span>{svc.cta}</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Common Issues We Fix — Typographic 3-Column Index (No icon-chip boxes) */}
      <section className="border-y border-ink-200 bg-brand-50/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
              Common issues we fix
            </h2>
            <p className="mt-2 text-base text-ink-600">
              All major brands: Dell, HP, Lenovo, Asus, Acer, Apple MacBook, and custom desktops.
            </p>
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {COMMON_ISSUES.map((issue) => {
              const Icon = issue.icon;
              return (
                <li
                  key={issue.label}
                  className="flex items-center gap-3 border-b border-ink-200/90 py-4"
                >
                  <Icon className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                  <span className="text-base font-medium text-ink-900">
                    {issue.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 6. Service Areas — 3-Column Hairline-Divided Directory (No cards) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Service areas
        </h2>
        <p className="mt-2 text-base text-ink-600">
          Doorstep pickup and delivery across the Mumbai Metropolitan Region.
        </p>

        <div className="mt-8 grid grid-cols-1 divide-y divide-ink-200 border-y border-ink-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            {
              city: "Mumbai",
              href: "/laptop-repair-mumbai",
              areas:
                "South Mumbai & Mumbai Suburban (Andheri, Bandra, Dadar, Powai, Goregaon, Malad, Borivali, Chembur)",
            },
            {
              city: "Thane",
              href: "/laptop-repair-thane",
              areas:
                "Thane West, Ghodbunder Road, Majiwada, Hiranandani, Mulund, Mira Road & Bhayandar",
            },
            {
              city: "Navi Mumbai",
              href: "/laptop-repair-navi-mumbai",
              areas: "Vashi, Nerul, Seawoods, Kharghar, Airoli & Belapur",
            },
          ].map((loc) => (
            <Link
              key={loc.city}
              href={loc.href}
              className="group flex flex-col justify-between py-6 transition-colors hover:bg-ink-50/70 md:px-6 md:first:pl-0 md:last:pr-0"
            >
              <div>
                <h3 className="font-heading text-xl font-bold text-ink-900 group-hover:text-brand-700">
                  {loc.city}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  {loc.areas}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                <span>View {loc.city} pickup details</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="border-t border-ink-200 bg-ink-50/60">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-6">
            <FaqAccordion items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 8. Consultation CTA + Final CTA Banner */}
      <ConsultationCTA />

      <section className="bg-brand-600 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="font-heading text-2xl font-bold sm:text-3xl">
              Need your laptop fixed without the guesswork?
            </h2>
            <p className="mt-2 text-base text-brand-100">
              Book a free pickup today. Written diagnosis before any repair, pay only on delivery.
            </p>
          </div>
          <Link
            href="/book-pickup"
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-bold text-brand-700 transition-all hover:bg-brand-50 active:scale-[0.98]"
          >
            <span>Book Free Pickup</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
