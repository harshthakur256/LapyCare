import type { Metadata } from "next";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { AdminLoginForm } from "./AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-ink-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <Wrench className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-heading text-xl font-bold text-ink-900">
              Lapy<span className="text-brand-600">Care</span> Admin
            </h1>
            <p className="text-xs text-ink-500">Team sign-in</p>
          </div>
        </div>

        <div className="mt-6">
          <AdminLoginForm />
        </div>

        <div className="mt-6 border-t border-ink-200 pt-4 text-center">
          <Link href="/" className="text-sm font-medium text-ink-600 hover:text-brand-700">
            &larr; Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
