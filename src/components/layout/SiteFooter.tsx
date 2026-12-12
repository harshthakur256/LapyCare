import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-ink-200 bg-ink-50 pb-24 pt-14 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo/lapycare-icon-512.png"
                alt="LapyCare logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-contain"
              />
              <span className="font-heading text-lg font-bold text-ink-900">
                Lapy<span className="text-brand-600">Care</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ink-600">
              Dedicated laptop repair &amp; refurbished sales workshop with{" "}
              {siteConfig.experienceYears}+ years of hands-on experience. Transparent diagnosis
              before any repair, free pickup, and pay on delivery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-ink-900">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/book-pickup" className="text-ink-600 hover:text-brand-700">
                  Book a Free Pickup
                </Link>
              </li>
              <li>
                <Link href="/free-consultation" className="text-ink-600 hover:text-brand-700">
                  Free Call Consultation
                </Link>
              </li>
              <li>
                <Link href="/enquiry?type=buy_laptop" className="text-ink-600 hover:text-brand-700">
                  Buy Second-Hand Laptop
                </Link>
              </li>
              <li>
                <Link href="/enquiry?type=rent_laptop" className="text-ink-600 hover:text-brand-700">
                  Rent a Laptop
                </Link>
              </li>
              <li>
                <Link href="/track" className="text-ink-600 hover:text-brand-700">
                  Track My Repair
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-ink-600 hover:text-brand-700">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/guides" className="text-ink-600 hover:text-brand-700">
                  Laptop Care Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Areas */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-ink-900">
              Service Areas
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/laptop-repair-mumbai" className="text-ink-600 hover:text-brand-700">
                  Laptop Repair in Mumbai
                </Link>
              </li>
              <li>
                <Link href="/laptop-repair-thane" className="text-ink-600 hover:text-brand-700">
                  Laptop Repair in Thane
                </Link>
              </li>
              <li>
                <Link
                  href="/laptop-repair-navi-mumbai"
                  className="text-ink-600 hover:text-brand-700"
                >
                  Laptop Repair in Navi Mumbai
                </Link>
              </li>
              <li className="pt-2">
                <Link href="/policies" className="text-ink-600 hover:text-brand-700">
                  Pricing, Warranty &amp; Privacy Policies
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-ink-600 hover:text-brand-700">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-ink-900">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ink-600">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <a href={`tel:${siteConfig.phone}`} className="hover:text-brand-700">
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <a href={`mailto:${siteConfig.email}`} className="hover:text-brand-700">
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <span>Serving {siteConfig.serviceAreas.join(", ")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <span>Hours: {siteConfig.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ink-200 pt-6 text-xs text-ink-500 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/policies#privacy" className="hover:text-ink-900">
              Data &amp; Privacy Notice
            </Link>
            <Link href="/policies#warranty" className="hover:text-ink-900">
              Repair Warranty
            </Link>
            <Link href="/contact" className="hover:text-ink-900">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
