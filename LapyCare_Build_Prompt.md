# LapyCare: Full Build Prompt

You are a senior full-stack engineer. Build the complete **LapyCare** website and admin dashboard described below. Work **phase by phase** (see "Build Phases" at the end). After each phase, make sure the app builds with no errors, summarize what was done, and continue to the next phase. Do not invent business facts. Anything unknown goes into the config file (`src/config/site.ts`) as a clearly marked placeholder.

---

## 1. Project Overview

**LapyCare** is a home-based laptop and computer repair and second-hand laptop business serving **Mumbai, Thane and Navi Mumbai**. It is run by a father and son. The father has 10+ years of experience in laptop and computer repair, refurbished sales and parts.

**Primary service: Repair with free pickup and pay on delivery**
1. Customer books a pickup on the website (no advance payment).
2. The team calls to confirm, then picks up the laptop.
3. The laptop is diagnosed at home. A diagnosis report is created on the admin dashboard and sent by email and WhatsApp. The team also calls the customer with the gist and the quote.
4. If the customer approves, the laptop is repaired, then delivered. **Payment is collected at delivery** (cash or UPI).

**Second service: Buy a second-hand laptop**
The customer fills a short enquiry form. The team calls them and matches their needs to the inventory. The same enquiry form also handles **Rent laptop** and **Buy parts** requests (selected by a dropdown).

**Brand goals:** trustworthy, clean, professional, friendly. The key trust points are: *transparent diagnosis report, no advance payment, pay on delivery, warranty on repairs, experienced technicians.*

---

## 2. Tech Stack (use exactly this)

- **Framework:** Next.js (latest stable, App Router) with **TypeScript**
- **Styling:** Tailwind CSS (mobile-first)
- **Database:** Neon Postgres, using `@neondatabase/serverless`
- **ORM:** Drizzle ORM with drizzle-kit migrations
- **Validation:** Zod (on both client and server for every form and server action)
- **Forms:** React Hook Form with the Zod resolver
- **Auth (admin only):** custom session auth. Passwords hashed with `bcryptjs` (or argon2), sessions as signed JWT in an `httpOnly`, `secure`, `sameSite=lax` cookie (use `jose`). Protect `/admin/*` routes with middleware plus server-side checks in every admin action. There is no public signup. Admin users are created by a seed script.
- **Email:** Resend (free tier), with simple HTML email templates
- **File uploads (pickup photos):** Vercel Blob
- **Hosting:** Vercel (a Render backend is NOT needed; use Next.js server actions and route handlers)
- **Fonts:** `next/font` with Poppins (headings) and Inter (body)
- **Icons:** `lucide-react`
- **Dates:** `date-fns` (display times in `Asia/Kolkata`)

Do not add other major dependencies without a strong reason.

---

## 3. Design System

**Theme: white and orange, clean and modern, fully mobile-friendly.**

| Token | Value | Use |
|---|---|---|
| `--brand-500` | `#F97316` | Primary orange (accents, icons, highlights) |
| `--brand-600` | `#EA580C` | Primary buttons (bold white text, at least 16px) |
| `--brand-700` | `#C2410C` | Orange text on white, hover states (passes contrast) |
| `--brand-50` | `#FFF7ED` | Soft section backgrounds, cards |
| `--brand-100` | `#FFEDD5` | Borders and badges |
| `--ink-900` | `#111827` | Main text |
| `--ink-600` | `#4B5563` | Secondary text |
| `--ink-200` | `#E5E7EB` | Borders |
| `--white` | `#FFFFFF` | Page background |

Register these in the Tailwind config as `brand` and `ink`.

**Design rules**
- **Mobile first.** Design for 360px width, then scale up. Test at 360, 768 and 1280px. There must be no horizontal scroll at any size.
- Minimum tap target is 44px. Body text is at least 16px. Inputs are 16px or larger (prevents iOS zoom).
- Rounded corners (`rounded-xl` / `rounded-2xl`), soft shadows, generous spacing.
- **Sticky mobile bottom bar** on public pages with two buttons: **Call** and **WhatsApp**. Add a **Book Pickup** CTA in the header.
- Header: logo (text logo "Lapy**Care**" with the "Care" part in orange, plus a small wrench or laptop icon), nav links, Book Pickup button. Use a hamburger menu on mobile.
- Footer: short about, quick links, service areas, contact details, policy links, copyright.
- Accessible: semantic HTML, labels on all inputs, visible focus rings, alt text on images, and AA contrast.
- Use skeleton loaders and clear success and error states on all forms. After a successful submit, show a confirmation message and a next-steps explanation.
- Don't use stock-photo clutter. Use icons, simple illustrations (inline SVG) and orange accent shapes.

---

## 4. Site Config (single source of truth)

Create `src/config/site.ts` exporting values used across the site, emails and SEO. Use clearly marked placeholders where needed.

```ts
export const siteConfig = {
  name: "LapyCare",
  tagline: "Laptop repair with free pickup. Pay only after it's fixed.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://lapycare.store",
  phone: "+91XXXXXXXXXX",            // TODO: replace
  whatsapp: "91XXXXXXXXXX",          // TODO: replace (no + sign)
  email: "hello@lapycare.store",     // TODO: confirm
  address: "TODO: area, city",       // shown as service base, not full home address
  serviceAreas: ["Mumbai", "Thane", "Navi Mumbai"],
  pickupFee: "TODO",                 // e.g. "₹200, waived if you go ahead with the repair"
  repairWarranty: "TODO",            // e.g. "30 days on the repaired part"
  unclaimedDeviceDays: 30,           // TODO: confirm
  experienceYears: 10,
  social: { instagram: "", youtube: "" },
  hours: "TODO",
};
```

---

## 5. Database Schema (Drizzle + Postgres)

Use UUID primary keys, `created_at` and `updated_at` timestamps, and indexes on frequently filtered columns (status, created_at, phone, job_code).

**customers**
- `id`, `name`, `phone`, `email` (nullable), `created_at`
- Reuse a customer if the same phone number already exists.

**tickets**
- `id`
- `job_code`: human-friendly, unique, format `LC-YYMM-0001`, auto-incrementing per month. Generate safely (use a DB sequence or transaction).
- `customer_id` (FK)
- `address` (text), `landmark` (nullable), `pincode` (nullable), `area` (nullable, set by admin, e.g. "Thane West"; used for the scheduler)
- `status` (enum): `booked`, `confirmed`, `picked_up`, `diagnosed`, `quote_sent`, `approved`, `declined`, `repairing`, `ready`, `delivered`, plus `cancelled`
- `scheduled_pickup_date` (date, nullable), `pickup_slot` (nullable: morning / afternoon / evening)
- Device (filled by admin): `device_type`, `brand`, `model`, `serial_number`
- `reported_issue` (text, nullable; admin can fill it from the call)
- `pickup_condition_notes` (text), `accessories_received` (text)
- `pickup_photos` (jsonb array of URLs)
- `diagnosis_notes` (text), `parts_used` (jsonb array of `{name, cost}`)
- `quote_amount` (integer, rupees), `final_amount` (integer), `parts_cost_total` (integer)
- `quote_approved_at` (timestamp, nullable), `approval_note` (text, nullable; e.g. "approved on call at 4:10 PM")
- `payment_method` (nullable: cash / upi), `delivered_at` (nullable)
- `source` (text, nullable)
- `terms_accepted_at` (timestamp)

**ticket_status_history**
- `id`, `ticket_id`, `from_status`, `to_status`, `note`, `changed_by` (admin id), `created_at`

**call_logs**
- `id`, `ticket_id`, `note`, `called_by` (admin id), `created_at`

**diagnosis_reports**
- `id`, `ticket_id` (FK), `public_token` (32+ char cryptographically random, unique, **unguessable**), `findings` (text), `recommended_work` (text), `estimated_cost` (integer), `estimated_days` (integer, nullable), `sent_via_email_at`, `created_at`, `updated_at`

**enquiries**
- `id`, `name`, `phone`, `type` (enum: `buy_laptop`, `rent_laptop`, `buy_parts`), `budget_range`, `use_case` (enum: study, coding, gaming, office, other), `preferred_brand`, `ram_storage_needs`, `notes`, `status` (enum: `new`, `contacted`, `closed`), `admin_notes`, `created_at`

**inventory**
- `id`, `title`, `brand`, `model`, `cpu`, `ram`, `storage`, `screen_size`, `gpu` (nullable), `battery_health` (nullable), `grade` (enum: A, B, C), `price` (integer), `cost_price` (integer, nullable, admin only), `status` (enum: `available`, `reserved`, `sold`), `notes`, `photos` (jsonb), `created_at`, `updated_at`

**admin_users**
- `id`, `name`, `email` (unique), `password_hash`, `created_at`, `last_login_at`

Provide a **seed script** (`npm run seed:admin`) that creates admin users from environment variables (`ADMIN1_EMAIL`, `ADMIN1_PASSWORD`, `ADMIN2_EMAIL`, `ADMIN2_PASSWORD`).

---

## 6. Public Website

### 6.1 Home (`/`)
Sections in this order:
1. **Hero:** headline ("Laptop not working? We pick it up, fix it, and you pay only on delivery."), subtext, two buttons: **Book a Free Pickup** (primary orange) and **Buy a Laptop** (outline). A trust strip underneath.
2. **Trust points (4 cards):** Detailed Diagnosis Report, No Advance Payment, Pay on Delivery, Warranty on Repairs. Add an "Experienced technicians (10+ years)" point.
3. **How it works:** 5 steps (Book, Confirm by call, Pickup and diagnose, Approve quote, Repair and deliver).
4. **Services:** Laptop and desktop repair, Second-hand laptops, Laptop rental, Parts. Each links to the relevant form.
5. **Common issues we fix:** a grid (screen, battery, keyboard, slow performance, no power, overheating, Windows/OS, data recovery, MacBook issues). Use icons.
6. **Service areas:** Mumbai, Thane, Navi Mumbai.
7. **FAQ** (accordion; also output as FAQ schema).
8. **Final CTA** banner.

### 6.2 Book a Repair Pickup (`/book-pickup`)
Fields (exactly these):
- Full name (required)
- Phone number (required, 10-digit Indian mobile, no OTP)
- Email (optional)
- Full address (required, multiline)
- Landmark (optional)
- Pincode (**optional**). Helper note under the field: *"Not sure? No problem, we can discuss it on call too."*
- Checkbox (required): "I agree to the Terms and the Backup and Privacy Notice" (links open the policies page)

Behavior:
- Zod validation with friendly error messages. Inline errors.
- Server action creates or reuses the customer, creates the ticket with status `booked`, generates the `job_code`, and writes the first status history row.
- Sends emails: confirmation to the customer (if email given) and a "new booking" alert to the admin email.
- Success screen shows the **job code**, the message "We will call you shortly to confirm the pickup", and a link to the Track page.
- If the pincode is entered, soft-check it against the service area (Mumbai, Thane and Navi Mumbai ranges; see the helper in `src/lib/pincode.ts`). If it looks outside the area, show a **non-blocking** note: "This may be outside our pickup area. We'll confirm on call." Never block submission.
- Include a hidden honeypot field and reject submissions that fill it.

### 6.3 Buy / Rent / Parts Enquiry (`/enquiry`, also reachable as `/buy-laptop`)
Fields:
- Name (required), phone (required, no OTP)
- Enquiry type dropdown (required): Buy laptop, Rent laptop, Buy parts (pre-selected via `?type=` query param)
- Budget range (dropdown: Under ₹15k, ₹15k–25k, ₹25k–40k, ₹40k+, Not sure)
- Use case (dropdown: Study, Coding, Gaming, Office, Other)
- Preferred brand (text, optional)
- RAM / storage needs (text, optional)
- Notes (optional)
- Honeypot field.

Success screen: "Thanks! We'll call you soon with options that match your needs." Email alert to the admin.

### 6.4 Track My Repair (`/track`)
- Inputs: **Job ID** and **phone number**.
- On a match, show a friendly progress stepper of the pipeline stages, plus the latest status time and a link to the diagnosis report (if one exists).
- On a mismatch, show one generic message ("We couldn't find a repair with these details") so that Job IDs can't be guessed or confirmed.
- Mark the page `noindex`.

### 6.5 Diagnosis Report (`/report/[token]`)
- Looked up by the unguessable `public_token`. No login.
- Shows: LapyCare branding, job code, device, date, **findings**, **recommended work**, **estimated cost**, estimated days, and a "Call us to approve" button plus a WhatsApp button.
- Print-friendly styles. Mark the page `noindex, nofollow`. Return 404 for unknown tokens.

### 6.6 How It Works (`/how-it-works`)
The 5-step flow with icons and short descriptions, plus a short FAQ.

### 6.7 Pricing and Policies (`/policies`)
Anchored sections, using values from `siteConfig` and marked `[TO CONFIRM]` where unknown:
- Pickup fee and the **waiver rule** (waived if the customer approves the repair)
- Diagnosis and quote process; no work starts without approval
- Pay on delivery (cash or UPI)
- Warranty on repairs
- **Data privacy and backup notice:** we don't access personal files; customers should back up data beforehand; we are not liable for data loss.
- Unclaimed device policy (after the configured number of days)
- Cancellation policy

### 6.8 About and Contact (`/about`, `/contact`)
- About: the founders' story, the father's 10+ years in the trade, why LapyCare exists (transparency and trust). Use placeholder copy in a clearly editable file.
- Contact: call button, WhatsApp button, email, service areas, hours, and a link to the Google Business Profile once available.

### 6.9 SEO landing pages and guides
- `/laptop-repair-mumbai`, `/laptop-repair-thane`, `/laptop-repair-navi-mumbai`: each with **unique** content (intro, common issues, how pickup works in that area, FAQ, CTA, and local landmarks and localities). Don't duplicate text across the three pages.
- `/guides` with 3 starter articles (static, written in MDX or TSX), for example:
  1. "How to check a second-hand laptop before buying"
  2. "Laptop battery draining fast? 7 things to check"
  3. "Laptop not turning on: what to try before repair"
- Each page links to the others and to the booking page (internal linking).

---

## 7. Admin Dashboard (`/admin`)

Protected area for the two admin accounts. Layout: a sidebar on desktop and a bottom or hamburger nav on mobile. Admin pages must be **fully usable on a phone** (the team uses it in the field). Mark all admin pages `noindex`.

### 7.1 Login (`/admin/login`)
Email and password. Generic error on failure. Redirect to `/admin` on success. A logout button in the layout.

### 7.2 Overview (`/admin`)
Cards: new bookings (status `booked`), pickups scheduled today, tickets in repair, ready for delivery, new enquiries. Each card links to the filtered list.

### 7.3 Tickets list (`/admin/tickets`)
- Table (cards on mobile) with job code, customer, phone, area, status badge, created date.
- **Filters:** status and date range. Search by job code, name or phone.
- Pagination.
- Quick actions: call (`tel:`) and WhatsApp (`wa.me`) buttons.

### 7.4 Ticket detail (`/admin/tickets/[id]`)
Sections:
- **Customer info:** name, phone, email, address, landmark, pincode, editable `area`.
- **Pickup scheduling:** pick a date and slot, set the area.
- **Device:** type, brand, model, serial number, reported issue.
- **Pickup record:** condition notes, accessories received, **photo upload** (multiple images, stored in Vercel Blob, displayed as a gallery).
- **Diagnosis:** notes, parts used (add and remove rows with name and cost), automatic parts cost total.
- **Quote:** quote amount, then approval (button "Mark approved" or "Mark declined" with an approval note and timestamp).
- **Final amount and payment:** final amount, payment method, delivered date.
- **Status:** a dropdown or step buttons to move through the pipeline. Every change writes a `ticket_status_history` row and optionally sends an email.
- **Call log:** add timestamped notes; a list below.
- **Diagnosis report:** a "Create / Edit report" form (findings, recommended work, estimated cost, estimated days). A **"Send report"** action that:
  1. emails the customer a link to `/report/[token]` (if email exists), and
  2. shows a **copyable WhatsApp click-to-chat link** with a pre-filled message containing the report link.
- **History timeline** of status changes.
- Print-friendly **pickup receipt** (job code, customer, device, condition and accessories, date) that can be shared or printed at pickup.

### 7.5 Pickup scheduler (`/admin/scheduler`)
Bookings with a scheduled date, **grouped by day and then by area**, showing slot, customer, address and phone with a map link (`https://www.google.com/maps/search/?api=1&query=<address>`). Also lists unscheduled `booked` tickets so they can be assigned quickly. Pickups and deliveries are both shown.

### 7.6 Enquiries inbox (`/admin/enquiries`)
List with type and status filters. Detail view with all fields, status (New, Contacted, Closed), admin notes, call and WhatsApp buttons. A matching-inventory hint (show available inventory items within the budget range).

### 7.7 Inventory (`/admin/inventory`)
- List with search, grade and status filters.
- Add, edit and delete items (specs, grade, price, cost price, status, photos, notes).
- Status toggle (available, reserved, sold).
- Cost price is visible to admins only. There is **no public catalog** in v1.

---

## 8. Notifications

**Email (Resend)**, with simple branded HTML templates (white background, orange accent):
1. **Booking received** (customer): job code, what happens next.
2. **New booking alert** (admin).
3. **Pickup confirmed** (customer): date and slot. Triggered when the status moves to `confirmed` and a date is set.
4. **Diagnosis report ready** (customer): link to the report.
5. **Repair completed / ready for delivery** (customer).
6. **New enquiry alert** (admin).

If Resend isn't configured, log the email to the console instead of failing. Email failures must never break the booking flow.

**WhatsApp:** no API. Use `https://wa.me/91XXXXXXXXXX?text=<encoded message>` links with ready-made message templates (pickup confirmed, report ready, repair completed, delivery today). Provide a helper in `src/lib/whatsapp.ts` that normalizes Indian phone numbers and builds the links. Surface these as buttons in the admin UI.

---

## 9. Security Requirements

- Validate **all** input with Zod on the server (not just the client).
- Use parameterized queries only (the ORM handles this).
- Escape and sanitize any user text rendered in emails.
- Admin routes: check the session in middleware **and** in every server action or route handler.
- Public report and track pages must not leak other customers' data; report tokens are random 32+ characters.
- Honeypot fields on both public forms. Also add a simple DB-backed or in-memory rate limit (for example 5 submissions per IP per hour) on form submissions; keep it lightweight.
- Don't expose `cost_price`, other customers' details or admin data on public routes.
- Set secure headers in `next.config` (X-Frame-Options, X-Content-Type-Options, Referrer-Policy).
- Never commit secrets; use environment variables.

---

## 10. SEO (advanced, do this properly)

**Technical**
- Server-render all public pages (Server Components) so Google gets real HTML.
- Per-page `generateMetadata`: unique title (under 60 characters), meta description (under 160), canonical URL, Open Graph and Twitter tags.
- Generate an Open Graph image (a static branded image is fine, or `opengraph-image.tsx`).
- `app/sitemap.ts` listing all public indexable pages (including city pages and guides). `app/robots.ts` that allows public pages and **disallows** `/admin`, `/report`, `/track` and `/api`.
- `noindex` on admin, report, track and thank-you states.
- Use `next/image` for all images with proper dimensions. Use `next/font`. Keep Lighthouse scores high (target 90+ on Performance, SEO, Accessibility and Best Practices on mobile).
- Clean, descriptive, lowercase URLs. A custom 404 page. A proper favicon and web app manifest (`manifest.ts`) with the orange theme color.
- Add `lang="en-IN"` to the `<html>` tag.

**Structured data (JSON-LD)**
- `LocalBusiness` / `ComputerRepair`-style schema on the home and contact pages: name, url, phone, areaServed (Mumbai, Thane, Navi Mumbai), openingHours, sameAs (social links).
- `Service` schema on the repair and city pages.
- `FAQPage` schema on pages with FAQs.
- `BreadcrumbList` on the city pages and guides.
- `Article` schema on guides.

**Content**
- Target keywords naturally: "laptop repair Mumbai / Thane / Navi Mumbai", "laptop repair pickup and delivery", "second hand laptop Mumbai with warranty", "laptop on rent Mumbai", "MacBook repair Mumbai".
- Each page has one H1, a logical H2/H3 structure, and internal links.

**Off-page checklist (do not code; output this as `SEO_CHECKLIST.md` for the owner)**
1. Verify the domain in **Google Search Console** and submit `sitemap.xml`.
2. Create and verify a **Google Business Profile** (service-area business; hide the home address; add categories, services, photos, hours).
3. Add the website to Google Business Profile and add the profile link to the site's contact page and schema `sameAs`.
4. Create Instagram and YouTube pages and link them from the site.
5. Collect the first 10 Google reviews from past customers.
6. Add the business to Justdial, Sulekha and similar local directories with consistent name, address and phone (NAP).
7. Set up Bing Webmaster Tools.
8. Add privacy-friendly analytics (Vercel Analytics or Google Analytics).

---

## 11. Folder Structure (suggested)

```
src/
  app/
    (public)/ page.tsx, book-pickup/, enquiry/, track/, report/[token]/,
              how-it-works/, policies/, about/, contact/, guides/,
              laptop-repair-mumbai/, laptop-repair-thane/, laptop-repair-navi-mumbai/
    admin/ login/, tickets/, scheduler/, enquiries/, inventory/
    api/ (only if needed)
    sitemap.ts, robots.ts, manifest.ts, not-found.tsx
  components/ ui/, layout/, forms/, admin/, seo/
  config/site.ts
  db/ schema.ts, index.ts, seed-admin.ts
  lib/ auth.ts, validators.ts, email.ts, whatsapp.ts, pincode.ts, job-code.ts, rate-limit.ts, utils.ts
  emails/ (HTML templates)
drizzle/ (migrations)
```

---

## 12. Environment Variables

Create `.env.example` with:
```
DATABASE_URL=            # Neon connection string
SESSION_SECRET=          # long random string
RESEND_API_KEY=
EMAIL_FROM=              # e.g. LapyCare <hello@lapycare.store>
ADMIN_NOTIFY_EMAIL=
BLOB_READ_WRITE_TOKEN=   # Vercel Blob
NEXT_PUBLIC_SITE_URL=https://lapycare.store
ADMIN1_EMAIL=
ADMIN1_PASSWORD=
ADMIN2_EMAIL=
ADMIN2_PASSWORD=
```

---

## 13. Out of Scope for v1 (do not build)

Online payments and gateway, automated WhatsApp Business API, customer accounts and login, public laptop catalog with prices and cart, rental management and invoicing, reviews section (use 3 static placeholder testimonials clearly marked as samples to be replaced), phone OTP verification.

---

## 14. Build Phases

1. **Setup:** Next.js, TypeScript, Tailwind theme (white and orange), fonts, layout (header, footer, sticky mobile call and WhatsApp bar), `siteConfig`, Drizzle and Neon connection, all schemas and migrations, `.env.example`, README with run and deploy steps.
2. **Booking form** with validation, honeypot, rate limit, job code generation, and success screen.
3. **Admin auth:** login, middleware, seed script, admin layout. Then the tickets list and ticket detail pages with all sections (including photo upload and call log).
4. **Status pipeline and history, diagnosis report creation, report public page, email sending, WhatsApp link helper, pickup receipt.**
5. **Track page.**
6. **Enquiry form and enquiries inbox.**
7. **Scheduler view, inventory management, policies, how-it-works, about and contact pages.**
8. **Home page polish, city SEO pages, guides, sitemap, robots, manifest, JSON-LD, metadata, OG image, `SEO_CHECKLIST.md`.**
9. **QA pass:** responsive check at 360, 768 and 1280px; Lighthouse; accessibility check; test the full flow (book, confirm, pick up, diagnose, send report, approve, repair, deliver, track); confirm the admin routes can't be reached without login; confirm the build passes for Vercel deployment.

## 15. Definition of Done

- Every page and flow above works end to end on mobile and desktop.
- White and orange theme is applied consistently, with accessible contrast.
- No admin data is reachable without login. Report links are unguessable.
- `npm run build` passes. The app deploys to Vercel with only the environment variables listed.
- README explains local setup, migrations, seeding admins, env vars, and deployment.
