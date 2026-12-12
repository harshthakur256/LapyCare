import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ConsultationCTA } from "@/components/ui/ConsultationCTA";

export const metadata: Metadata = {
  title: "Pricing, Warranty & Privacy Policies",
  description:
    "LapyCare pickup fee waiver rule, diagnosis and approval policy, pay on delivery, repair warranty, data backup and privacy notice.",
  alternates: { canonical: `${siteConfig.url}/policies` },
};

export default function PoliciesPage() {
  const pickupFeeText =
    siteConfig.pickupFee === "TODO"
      ? "[TO CONFIRM] Standard pickup/inspection fee applies only if you decline the repair quote; it is completely waived when you proceed with the repair."
      : siteConfig.pickupFee;

  const warrantyText =
    siteConfig.repairWarranty === "TODO"
      ? "[TO CONFIRM] Repaired parts carry a limited service warranty covering the specific part replaced or work performed. Physical, liquid, or electrical surge damage is excluded."
      : siteConfig.repairWarranty;

  return (
    <>
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
        Pricing &amp; Policies
      </h1>
      <p className="mt-3 text-base text-ink-600">
        Clear, upfront terms for every LapyCare pickup, diagnosis, and repair.
      </p>

      <div className="mt-10 divide-y divide-ink-200 border-y border-ink-200">
        <section id="pickup" className="py-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            1. Pickup Fee &amp; Waiver Rule
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-600">
            {pickupFeeText}
          </p>
        </section>

        <section id="diagnosis" className="py-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            2. Diagnosis &amp; Quote Approval
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-600">
            After picking up your laptop, we diagnose the issue and send you a written diagnosis report with the recommended work and estimated cost. No repair work or part replacement starts without your explicit approval.
          </p>
        </section>

        <section id="payment" className="py-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            3. Pay on Delivery
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-600">
            We do not ask for advance payment on our website. Once your laptop is repaired, tested, and delivered back to you, you can pay by Cash or UPI.
          </p>
        </section>

        <section id="warranty" className="py-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            4. Warranty on Repairs
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-600">{warrantyText}</p>
        </section>

        <section
          id="privacy"
          className="bg-brand-50/40 px-4 py-6 sm:px-6"
        >
          <h2 className="font-heading text-xl font-bold text-ink-900">
            5. Data Privacy &amp; Backup Notice
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink-700">
            <li>
              We do not access, copy, or browse your personal files unless data recovery is explicitly requested by you.
            </li>
            <li>
              Customers are strongly advised to back up all important data before handing over their device for pickup.
            </li>
            <li>
              While we handle every device with care, LapyCare is not liable for data loss during hardware diagnostics, OS reinstallation, or storage failure.
            </li>
          </ul>
        </section>

        <section id="unclaimed" className="py-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            6. Unclaimed Device Policy
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-600">
            Devices that remain unclaimed for more than{" "}
            <strong>{siteConfig.unclaimedDeviceDays} days</strong> after repair completion or quote decline (despite reminders via call, WhatsApp, or email) may incur storage fees or be disposed of/recycled to recover costs.{" "}
            <span className="text-xs text-ink-500">[TO CONFIRM]</span>
          </p>
        </section>

        <section id="cancellation" className="py-6">
          <h2 className="font-heading text-xl font-bold text-ink-900">
            7. Cancellation Policy
          </h2>
          <p className="mt-2 text-base leading-relaxed text-ink-600">
            You can cancel a pickup booking anytime before our technician is dispatched at zero charge. Simply call or WhatsApp us with your Job ID.
          </p>
        </section>
      </div>

      <div className="mt-10">
        <Link
          href="/book-pickup"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand-600 px-6 text-base font-semibold text-white hover:bg-brand-700"
        >
          Book a Free Pickup
        </Link>
      </div>
    </section>
    <ConsultationCTA />
    </>
  );
}
