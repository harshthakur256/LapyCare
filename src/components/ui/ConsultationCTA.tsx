import Link from "next/link";
import { PhoneCall, ArrowRight } from "lucide-react";

export function ConsultationCTA() {
  return (
    <section className="border-y border-brand-200 bg-brand-50/70">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-lg font-bold text-ink-900">
              Not sure what your laptop needs?
            </h2>
            <p className="text-sm text-ink-600">
              Get honest advice on repair, upgrades, or buying—free 5–10 minute callback, zero obligation.
            </p>
          </div>
        </div>
        <Link
          href="/free-consultation"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98]"
        >
          <span>Free Call Consultation</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
