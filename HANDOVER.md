# LapyCare — Engineering & Design Handover

This document provides complete context for any AI coding agent or engineer continuing work on **LapyCare**. Read this before editing any UI, schema, or config files.

---

## 1. What We Are Aiming For (Business & Product Goal)

**LapyCare** is a laptop & computer repair, refurbished laptop sales, rental, and parts business serving **Mumbai (including Mumbai Suburban)**, **Thane (including Mira Road & Bhayandar)**, and **Navi Mumbai**.

### Core Value Proposition
1. **Free Pickup & Pay on Delivery (Primary Flow):**
   - Customer books a pickup on `/book-pickup` (no advance payment, no OTP; address and note are optional).
   - Team calls to confirm slot & address, picks up the laptop, and logs condition/accessories/photos in `/admin/tickets/[id]`.
   - Team diagnoses the laptop, creates a written report, and sends the private `/report/[token]` link via email and WhatsApp.
   - Customer can click **Approve Repair Quote** directly on `/report/[token]` (which automatically updates the ticket status to `approved` in the admin dashboard) or approve via Call/WhatsApp.
   - Team repairs, delivers, and collects payment on delivery (Cash or UPI).
2. **Free Call Consultation (`/free-consultation`):**
   - Visitors unsure about repairs, upgrades, or buying can request a free 5–10 minute callback.
   - Admins can triage requests in `/admin/enquiries` (ASAP requests sorted first, >2h new requests highlighted) and convert them into pickup tickets with one click (**Convert to pickup ticket**).
3. **Buy / Rent / Parts Enquiry (`/enquiry`, `/buy-laptop`):**
   - Captures budget, use case, and specs; admins match against private `/admin/inventory` (no public catalog in v1).

### Important Copy & Brand Rules
- **Do NOT mention "father-and-son" anywhere.** Refer to LapyCare's experienced technicians and workshop (10+ years of hands-on experience).
- **No fake urgency, no emojis, no AI buzzwords** ("elevate", "seamless", "unlock", "next-gen", etc.).
- Business details live in [src/config/site.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/config/site.ts) as the single source of truth.

---

## 2. Tech Stack & Exact Versions

Defined in [package.json](file:///Users/harsh_thakur/Desktop/LapyCare/package.json):
- **Framework:** Next.js `16.5.1` (App Router, Turbopack) + React `19.3.1` + TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack` + `@theme inline` in [src/app/globals.css](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/globals.css))
- **Fonts:** `Poppins` (headings) + `Inter` (body) via `next/font/google` in [src/app/layout.tsx](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/layout.tsx)
- **Database:** Neon Postgres (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm` + `drizzle-kit`)
- **Validation & Forms:** Zod (`zod` v4 — note: use `{ message: "..." }`, NOT `errorMap`) + `react-hook-form` + `@hookform/resolvers`
- **Auth (Admin):** Custom JWT (`jose`) in `httpOnly` cookie (`lapycare_admin_session`) + `bcryptjs` password hashing + `src/middleware.ts`
- **Email:** Resend (`resend`) with safe console fallback when `RESEND_API_KEY` is unset ([src/lib/email.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/lib/email.ts))
- **File Uploads:** Vercel Blob (`@vercel/blob`) via [src/app/api/admin/upload/route.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/api/admin/upload/route.ts)
- **Icons & Dates:** `lucide-react`, `date-fns` (all timestamps displayed in `Asia/Kolkata` via `formatIST`)

---

## 3. UI & Design Direction (CRITICAL — What To Do & What NOT To Do)

### Skills & References Used
- Local [SKILL.md](file:///Users/harsh_thakur/Desktop/LapyCare/SKILL.md) (`design-taste-frontend`)
- [Viraj584/ui-forge](https://github.com/Viraj584/ui-forge) — **2D editorial design principles ONLY (strictly NO 3D/WebGL)**.

### Strict UI Rules — DO NOT VIOLATE
1. **NO card-block grids or ticket-style boxes on public pages:**
   - Do **not** build 3-column or 4-column grids of identical rounded bordered cards (`rounded-2xl border p-6`) or icon-in-a-chip mosaics.
   - Instead, use **2D Swiss-grid editorial layouts**: 12-column asymmetric splits (`lg:grid-cols-12`), hairline dividers (`border-y border-ink-200`, `divide-y divide-ink-200`), numbered ledgers (`01`, `02`, `03` in `font-mono tabular-nums`), connected horizontal steppers, and clean typographic columns.
2. **NO pill/badge eyebrows above headings:**
   - Do **not** use `rounded-full border border-brand-200 bg-brand-50` pills like `[MUMBAI • THANE • NAVI MUMBAI]` or `[TRANSPARENT 5-STEP PROCESS]`.
   - Use the plain uppercase editorial eyebrow style from the Home page:
     `<p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Mumbai &middot; Thane &middot; Navi Mumbai</p>`
3. **Interactive, Engaging 2D Forms:**
   - Forms use numbered architectural sections (`01 / ...`, `02 / ...`, `03 / ...`) with a `2px` orange top rule (`border-t-2 border-brand-600`) and hairline section dividers.
   - Prefer tactile 2D segmented buttons / option chips (`min-h-[44px]`, `active:scale-[0.98]`, clear orange active state) over plain `<select>` dropdowns where options are short (e.g., Enquiry type, Budget range, Use case, Call time).
4. **Color System (White & Orange):**
   - `brand-500` (`#F97316`), `brand-600` (`#EA580C`), `brand-700` (`#C2410C`), `brand-50` (`#FFF7ED`), `brand-100` (`#FFEDD5`), `ink-900` (`#111827`), `ink-600` (`#4B5563`), `ink-200` (`#E5E7EB`), `white` (`#FFFFFF`).
   - Never use pure `#000000` or AI purple/blue gradients.
5. **Accessibility & Mobile First:**
   - Test at `360px`, `768px`, and `1280px` with zero horizontal overflow.
   - Minimum tap target `44x44px`; inputs `>=16px` font-size (prevents iOS Safari zoom).
   - Sticky mobile bottom bar ([MobileStickyBar.tsx](file:///Users/harsh_thakur/Desktop/LapyCare/src/components/layout/MobileStickyBar.tsx)) has 3 equal buttons (`Call`, `WhatsApp`, `Free Consult`) fitting cleanly at 360px.

---

## 4. What Has Been Created (File & Route Map)

### Config, Assets & Documentation
- [src/config/site.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/config/site.ts) — Business phone, WhatsApp, email, address, pickupFee, repairWarranty, hours, social links, consultation settings.
- `public/logo/` — Logo assets copied from `LapyCare logo/` (`lapycare-icon-512.png`, `lapycare-logo.svg`, etc.) wired into Header, Footer, and Manifest.
- [SEO_CHECKLIST.md](file:///Users/harsh_thakur/Desktop/LapyCare/SEO_CHECKLIST.md) — Off-page SEO tasks for the owner.
- [README.md](file:///Users/harsh_thakur/Desktop/LapyCare/README.md) — Setup and Vercel deploy guide.

### Database & Auth
- [src/db/schema.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/db/schema.ts) — Tables: `customers`, `tickets`, `ticket_status_history`, `call_logs`, `diagnosis_reports`, `enquiries`, `inventory`, `admin_users`, `rate_limits`.
- `drizzle/` — Migrations `0000_colorful_master_chief.sql` and `0001_plain_wong.sql` (both applied to Neon project `icy-bar-42003068`, org `org-quiet-brook-01058569`).
- [src/db/seed-admin.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/db/seed-admin.ts) — Seeds `ADMIN1_*` and `ADMIN2_*` from `.env.local`.
- [src/lib/auth.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/lib/auth.ts) & [src/middleware.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/middleware.ts) — Protects `/admin/*` (except `/admin/login`).

### Public Routes (`src/app/(public)/`)
- `/` ([page.tsx](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/(public)/page.tsx)) — Asymmetric 2D editorial hero + SVG diagnostic schematic, trust ledger, 5-step rail, interactive service rows, 3-col issue index, 3-col city directory, FAQ, `<ConsultationCTA />`, final CTA.
- `/book-pickup` — Optional address, optional note (`reportedIssue`), pincode soft-check ([pincode.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/lib/pincode.ts)), honeypot, rate limit, `LC-YYMM-0001` job code ([job-code.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/lib/job-code.ts)), emails.
- `/free-consultation` — Free callback request form with dynamic note placeholder, JSON-LD, FAQ, Call/WhatsApp fallback.
- `/enquiry` & `/buy-laptop` — Buy/Rent/Parts enquiry with 2D tactile chips and `?type=` pre-selection.
- `/track` — Job ID + phone lookup with pipeline stepper & diagnosis report link (`noindex`).
- `/report/[token]` — Unguessable public diagnosis report with **one-click `Approve Repair Quote` button** ([ApproveReportButton.tsx](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/(public)/report/[token]/ApproveReportButton.tsx), [actions.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/(public)/report/[token]/actions.ts)) that auto-updates ticket status to `approved`, plus Call, WhatsApp, and Print (`noindex, nofollow`).
- `/how-it-works`, `/policies`, `/about`, `/contact`, `/guides`, `/guides/[slug]` (3 articles), `/laptop-repair-mumbai`, `/laptop-repair-thane`, `/laptop-repair-navi-mumbai`.
- SEO files: [sitemap.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/sitemap.ts), [robots.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/robots.ts), [manifest.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/manifest.ts), [opengraph-image.tsx](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/opengraph-image.tsx), [not-found.tsx](file:///Users/harsh_thakur/Desktop/LapyCare/src/app/not-found.tsx).

### Admin Routes (`src/app/admin/`)
- `/admin/login` — Email/password login.
- `/admin` — Overview cards (New Bookings, Pickups Today, In Repair, Ready for Delivery, New Enquiries, New Consultation Requests).
- `/admin/tickets` & `/admin/tickets/[id]` & `/admin/tickets/[id]/receipt` — Search/filter/paginated tickets, full ticket workspace (editable address, schedule, device, Vercel Blob photo upload, parts calculator, quote approval, call logs, status history, diagnosis report + Resend email + copyable WhatsApp template, printable pickup receipt).
- `/admin/scheduler` — Pickups grouped by day and area + Google Maps links + unscheduled `booked` quick-confirm + ready deliveries.
- `/admin/enquiries` — Filterable inbox for `free_consultation`, `buy_laptop`, `rent_laptop`, `buy_parts`; ASAP sorting; >2h overdue highlight; matching inventory hints; **Convert to pickup ticket** action.
- `/admin/inventory` — Private refurbished laptop inventory CRUD (cost price admin-only).

---

## 5. Known Gotchas & Technical Notes

1. **Next.js 16 Turbopack on Node 24 (macOS):**
   - `next.config.ts` sets `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` to avoid `EPERM 127.0.0.1` child-process IPC errors during `npm run dev`.
2. **macOS Duplicate `.next` Type Files:**
   - If iCloud/Finder or concurrent `dev`+`build` creates `.next/types/routes.d 2.ts`, clean before `tsc` with:
     `find .next -name "* [0-9].*" -delete`
3. **`.env.local` Password Quoting:**
   - Passwords in `.env.local` containing `#` must be wrapped in double quotes (`"..."`) so `dotenv` does not truncate at `#`.
4. **ESM Hoisting in Scripts:**
   - Scripts like `src/db/seed-admin.ts` must load `dotenv` before dynamically importing `./index` (`await import("./index")`), otherwise `src/db/index.ts` evaluates `process.env.DATABASE_URL` before `.env.local` is injected.
5. **Satori (`opengraph-image.tsx`):**
   - Every `<div>` with more than one child node (including text + `<span>`) must explicitly have `display: "flex"`.

---

## 6. Future Steps & Remaining Work

1. **End-to-End Live Flow QA:**
   - Test in browser at `360px`, `768px`, and `1280px`: Book pickup -> Admin confirm -> Pick up & upload photo -> Create & send diagnosis report -> Customer clicks **Approve Repair Quote** on `/report/[token]` -> Mark repairing -> Ready -> Delivered -> Verify `/track`.
   - Test `/free-consultation` -> Admin `/admin/enquiries` -> **Convert to pickup ticket** -> Fill address in `/admin/tickets/[id]`.
   - Verify Resend email delivery and Vercel Blob photo uploads with real keys in `.env.local`.
2. **Production Deployment (Vercel):**
   - Push to GitHub, import into Vercel, add all `.env.example` variables in Vercel project settings, and deploy.
   - Verify Resend sending domain (`lapycare.store`) so customer emails don't land in spam.
3. **Post-Launch SEO & Business Config:**
   - Update `social.googleBusinessProfile` in [src/config/site.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/config/site.ts) once created, and complete [SEO_CHECKLIST.md](file:///Users/harsh_thakur/Desktop/LapyCare/SEO_CHECKLIST.md).
   - Confirm `unclaimedDeviceDays` and `consultationCallbackWindow` in [src/config/site.ts](file:///Users/harsh_thakur/Desktop/LapyCare/src/config/site.ts).
4. **Out of Scope for v1 (Do Not Build Unless Requested):**
   - Online payment gateway, automated WhatsApp Business API, customer login/accounts, public laptop catalog/cart, phone OTP verification.
