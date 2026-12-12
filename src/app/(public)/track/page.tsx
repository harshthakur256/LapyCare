import type { Metadata } from "next";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = {
  title: "Track My Repair",
  description: "Check the live status of your LapyCare laptop repair using your Job ID and phone number.",
  robots: { index: false, follow: false },
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ jobCode?: string }>;
}) {
  const params = await searchParams;

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          Track My Repair
        </h1>
        <p className="mt-2 text-base text-ink-600">
          Enter your Job ID and the phone number used at booking to see your repair stage and diagnosis report.
        </p>
      </div>

      <TrackForm initialJobCode={params.jobCode ?? ""} />
    </section>
  );
}
