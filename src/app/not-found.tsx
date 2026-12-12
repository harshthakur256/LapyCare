import Link from "next/link";
import { Wrench, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Wrench className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-heading text-3xl font-bold text-ink-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-base text-ink-600">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/book-pickup"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-ink-200 px-5 text-sm font-semibold text-ink-800 hover:bg-ink-50"
        >
          Book a Pickup
        </Link>
      </div>
    </div>
  );
}
