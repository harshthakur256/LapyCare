"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/enquiry", label: "Buy / Rent" },
  { href: "/track", label: "Track Repair" },
  { href: "/policies", label: "Policies" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-ink-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl focus-visible:outline-brand-600"
          aria-label="LapyCare Home"
        >
          <Image
            src="/logo/lapycare-icon-512.png"
            alt="LapyCare logo"
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl object-contain"
            priority
          />
          <span className="font-heading text-xl font-bold tracking-tight text-ink-900">
            Lapy<span className="text-brand-600">Care</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/free-consultation"
            className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            Free Call Consultation
          </Link>
          <a
            href={`tel:${siteConfig.phone}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-900"
          >
            <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <span>Call Us</span>
          </a>
          <Link
            href="/book-pickup"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-700 active:scale-[0.98]"
          >
            Book Pickup
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/book-pickup"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98]"
          >
            Book Pickup
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-ink-200 text-ink-700 transition-colors hover:bg-ink-50 active:scale-[0.98]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          className="border-t border-ink-200 bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center rounded-xl px-4 text-base font-medium transition-colors",
                    active
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-700 hover:bg-ink-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/free-consultation"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-4 text-base font-semibold text-brand-700 hover:bg-brand-50"
            >
              Free Call Consultation
            </Link>
            <Link
              href="/guides"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-4 text-base font-medium text-ink-700 hover:bg-ink-50"
            >
              Repair Guides
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
