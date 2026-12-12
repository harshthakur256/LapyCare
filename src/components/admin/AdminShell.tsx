"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Ticket,
  CalendarDays,
  Inbox,
  Laptop,
  LogOut,
  Menu,
  X,
  Wrench,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAdmin } from "@/app/admin/login/actions";

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/tickets", label: "Tickets", icon: Ticket, exact: false },
  { href: "/admin/scheduler", label: "Scheduler", icon: CalendarDays, exact: false },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, exact: false },
  { href: "/admin/inventory", label: "Inventory", icon: Laptop, exact: false },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex min-h-screen bg-ink-50">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-ink-200 bg-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-ink-200 px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="font-heading text-lg font-bold text-ink-900">
              Lapy<span className="text-brand-600">Care</span>
            </span>
            <span className="block text-xs text-ink-500">Admin Console</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-ink-700 hover:bg-ink-50 hover:text-ink-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-ink-200 p-3 space-y-2">
          <div className="px-3 py-1.5 text-xs text-ink-500">
            Signed in as <strong className="text-ink-900">{adminName}</strong>
          </div>
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium text-ink-600 hover:bg-ink-50 hover:text-ink-900"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Public Site</span>
          </Link>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Wrench className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-heading text-base font-bold text-ink-900">
              Lapy<span className="text-brand-600">Care</span> Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen((p) => !p)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-ink-200 text-ink-700"
            aria-label={drawerOpen ? "Close admin menu" : "Open admin menu"}
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="no-print border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
            <div className="space-y-1">
              {adminNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium",
                      active ? "bg-brand-50 text-brand-700" : "text-ink-700"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <form action={logoutAdmin} className="pt-2">
                <button
                  type="submit"
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Quick Nav */}
        <nav
          aria-label="Mobile admin quick navigation"
          className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ink-200 bg-white lg:hidden"
        >
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active ? "text-brand-700" : "text-ink-500"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
