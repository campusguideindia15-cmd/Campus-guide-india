# Campus Guide.india

A production-ready Next.js (App Router) + TypeScript + Tailwind CSS + Firebase + Upstash Redis + Server-Side Gemini AI platform helping Class 12 students and parents across India explore colleges, courses, entrance exams, compare options side by side, and book 1-on-1 admission counselling.

---

## 1. Quick Start (Local Development)

### Prerequisites
- **Node.js** `v20+` (verified on `v22.23.2`)
- **npm** `v10+`
- A **Firebase** project (Firestore, Authentication, Storage)
- An **Upstash Redis** database (REST URL & Token)
- A **Google Gemini API key** (server-side only, optional for local UI work)

### Setup Steps
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env.local` from `.env.example`:**
   ```bash
   cp .env.example .env.local
   ```
3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
   > In non-production (`NODE_ENV=development`), if Firebase Admin credentials are not configured yet, public pages fall back to `isSample: true` records in `src/data/seed/` and display a clear **Sample Data Notice** plus `noindex` meta tags.

---

## 2. Environment Variables Reference

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical base URL (e.g. `https://campusguideindia.in`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Digits-only WhatsApp number with country code (`91...`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | Optional Google Analytics 4 ID (`G-...`), loaded only after cookie consent |
| `NEXT_PUBLIC_META_PIXEL_ID` | Public | Optional Meta Pixel ID, loaded only after cookie consent |
| `NEXT_PUBLIC_SENTRY_DSN` | Public | Optional Sentry DSN for client error boundary reporting |
| `DISABLE_SAMPLE_FALLBACK` | Server | Set `"true"` to disable sample seed fallback even in non-production |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Public | Firebase Web App API key (used on `/admin/login`) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Public | Firebase Auth domain (e.g. `your-app.firebaseapp.com`) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Public | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Public | Firebase Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Public | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Public | Firebase Web App ID |
| `FIREBASE_PROJECT_ID` | **Server-only** | Firebase Admin SDK project ID |
| `FIREBASE_CLIENT_EMAIL` | **Server-only** | Service account client email |
| `FIREBASE_PRIVATE_KEY` | **Server-only** | Service account private key (preserve `\n` escapes) |
| `UPSTASH_REDIS_REST_URL` | **Server-only** | Upstash Redis REST URL (required in production — fails closed if missing) |
| `UPSTASH_REDIS_REST_TOKEN` | **Server-only** | Upstash Redis REST token |
| `GEMINI_API_KEY` | **Server-only** | Google Gemini API key (NEVER prefix with `NEXT_PUBLIC_`) |
| `GEMINI_MODEL` | **Server-only** | Model ID (defaults to `gemini-2.5-flash`) |
| `AI_DAILY_REQUEST_CAP` | **Server-only** | Global daily AI request limit across chat/recommender/drafts (default `200`) |
| `LEAD_WEBHOOK_URL` | **Server-only** | Optional webhook URL (WhatsApp provider / Zapier / Make / Slack) on lead creation |
| `RESEND_API_KEY` | **Server-only** | Optional Resend API key for lead alert emails |
| `NOTIFICATION_EMAIL_TO` | **Server-only** | Counsellor inbox receiving lead alerts |
| `NOTIFICATION_EMAIL_FROM` | **Server-only** | Verified sender address in Resend |
| `CRON_SECRET` | **Server-only** | Bearer secret protecting `/api/cron/cleanup-chat-logs` |
| `SENTRY_DSN` | **Server-only** | Optional server-side Sentry DSN |

---

## 3. Firebase Setup

1. **Create Firebase Project & Enable Services:**
   - Enable **Cloud Firestore** (Production mode).
   - Enable **Firebase Authentication** → Sign-in method → **Email/Password** (keep public registration disabled in app; only admin-created accounts work).
   - Under **Authentication → Settings → Authorized domains**, add `localhost` and your production Vercel/custom domain.
   - Enable **Firebase Storage** if uploading campus images (`firebasestorage.googleapis.com` is configured in `next.config.ts`).
2. **Deploy Security Rules & Indexes:**
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
   - `firestore.rules` denies **all** client reads/writes on `leads`, `users`, `analyticsDaily`, `chatbotLogs`, and `auditLogs`, allows public reads only on `status == "published"` content, and blocks all client writes.
   - `firestore.indexes.json` defines required composite indexes for `domains`, `blogPosts`, `leads`, and `chatbotLogs`.
3. **Configure Firestore TTL for 90-Day Chatbot Log Deletion:**
   - In Google Cloud Console → Firestore → **Time-to-live (TTL)**, create a TTL policy on collection group `chatbotLogs` using field `expiresAt`.
   - As a backup, `vercel.json` runs `GET /api/cron/cleanup-chat-logs` daily at `03:00 UTC` (requires `CRON_SECRET`).

---

## 4. Upstash Redis Setup

1. Create a Redis database at [console.upstash.com](https://console.upstash.com).
2. Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` into `.env.local` and Vercel env vars.
3. Upstash powers:
   - Lead form rate limiting (`5 requests / 10 min` per IP)
   - College view rate limiting & 6-hour IP-hash deduplication (`/api/analytics/view`)
   - Admin auth & write rate limiting
   - AI rate limiting + global daily cap (`AI_DAILY_REQUEST_CAP`)
   > **Important:** In `NODE_ENV=production`, rate limiters fail closed if Upstash credentials are missing (there is no in-memory fallback).

---

## 5. Creating the First Admin & Seeding Sample Data

### Create First `super_admin`
```bash
npm run create-admin -- --email admin@campusguideindia.in --password "StrongPassword123!" --name "Founder"
```
This creates/updates the Firebase Auth user, sets `{ role: "super_admin" }` claims, and writes `users/{uid}` with `active: true`.
- Roles supported: `super_admin` (full access), `editor` (content, bulk import, AI drafts, chatbot/audit logs — no leads PII), `counsellor` (leads CRM & CSV export only).

### Seed Sample Data (Dev / Staging Only)
```bash
npm run seed
```
Writes sample domains, exams, courses, colleges, and blog posts idempotently with `isSample: true` and `verified: false`. Refuses to run when `NODE_ENV=production` unless `--force` is passed.

---

## 6. Bulk CSV Import & Content Workflow

### Content Workflow
- All content (`colleges`, `courses`, `domains`, `exams`, `blogPosts`) uses statuses: `draft` → `pending_review` → `published`.
- Every save recomputes denormalized fields (`courseIds`, `minAnnualFeeINR`, `maxAnnualFeeINR`, `examNames`), records a PII-free entry in `auditLogs`, and immediately revalidates Next.js cache tags & paths.
- Admin **AI Draft** saves generated `summary`, `overview`, and `faqs` strictly into `aiDraft` with out-of-source number warnings. Clicking **Approve & Move to Main** moves status to `pending_review` — nothing publishes without manual admin action.

### Bulk CSV Import (`/admin/import`)
- Accepts `.csv` files only (max **1 MB**, max **200 rows**) for `colleges`, `courses`, and `exams`.
- Downloadable CSV templates are available directly inside `/admin/import`.
- Validates every row with Zod, rejects slug duplicates or existing database slug conflicts (never overwrites existing/published records), and imports valid rows strictly as `draft`.

### Editing the Student Counselling Form
- Edit `src/config/counselling-form.ts` to add, reorder, or modify form fields. Shared Zod validation in `src/lib/validation/counselling.ts` updates automatically, and extra fields persist in `leads.customFields`.

---

## 7. Verification & Vercel Deployment

### Local Verification Commands
```bash
npm run typecheck
npm run lint
npm run build
npx tsx scripts/test-ai-safety.ts
```

### Deploy to Vercel
1. Push your repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add all environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
3. Set `DISABLE_SAMPLE_FALLBACK=true` in Production (and `NODE_ENV=production` automatically excludes sample seed data).
4. Set `CRON_SECRET` to a random 32+ char string so Vercel Cron can call `/api/cron/cleanup-chat-logs`.
5. Set `NEXT_PUBLIC_SITE_URL` to your final HTTPS domain (e.g. `https://campusguideindia.in`).
6. Add the deployed domain to **Firebase Authentication → Authorized Domains**.
7. Deploy (`vercel --prod` or merge to `main`) and complete [PRE_LAUNCH_CHECKLIST.md](./PRE_LAUNCH_CHECKLIST.md).
