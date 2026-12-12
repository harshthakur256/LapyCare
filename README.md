# LapyCare

Website and Admin Dashboard for **LapyCare** — doorstep laptop & computer repair with free pickup and pay on delivery, plus second-hand laptop, rental, and parts enquiries across Mumbai, Thane, and Navi Mumbai.

## Tech Stack

- **Framework:** Next.js App Router (TypeScript)
- **Styling:** Tailwind CSS v4 (white & orange theme, Poppins + Inter)
- **Database & ORM:** Neon Postgres (`@neondatabase/serverless`) + Drizzle ORM
- **Validation & Forms:** Zod + React Hook Form
- **Auth (Admin):** Custom JWT session (`jose`) in `httpOnly` cookie + `bcryptjs`
- **Email:** Resend (`resend`) with console fallback if not configured
- **Uploads:** Vercel Blob (`@vercel/blob`)

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `DATABASE_URL`: Neon Postgres connection string
   - `SESSION_SECRET`: Long random string (32+ chars)
   - `NEXT_PUBLIC_SITE_URL`: `http://localhost:3000` locally, or `https://lapycare.store` in production
   - `ADMIN1_EMAIL`, `ADMIN1_PASSWORD` (and optionally `ADMIN2_EMAIL`, `ADMIN2_PASSWORD`)
   - Optional for emails/uploads: `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL`, `BLOB_READ_WRITE_TOKEN`

3. **Run database migrations:**
   ```bash
   npm run db:migrate
   ```

4. **Seed admin users:**
   ```bash
   npm run seed:admin
   ```

5. **Update business placeholders:**
   Edit `src/config/site.ts` to replace `phone`, `whatsapp`, `email`, `address`, `pickupFee`, `repairWarranty`, `hours`, and social links.

6. **Run development server:**
   ```bash
   npm run dev
   ```

## Deployment (Vercel)

1. Push the repository to GitHub and import it into Vercel.
2. Add all environment variables from `.env.example` in the Vercel project settings.
3. Run `npm run db:migrate` and `npm run seed:admin` against your production Neon `DATABASE_URL`.
4. Deploy!
