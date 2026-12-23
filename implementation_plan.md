# Campus Guide.india — Implementation Plan, Architecture & Data Schema

> **Status:** Awaiting approval before Phase (a) implementation begins.

---

## 1. Architecture & Technical Decisions

| Layer | Choice | Notes |
|---|---|---|
| **Framework** | Next.js 15 (App Router) + TypeScript | Server Components for SEO & fast initial paint; Route Handlers for server-only APIs |
| **Styling** | Tailwind CSS + `clsx` / `tailwind-merge` | Mobile-first, WCAG AA contrast, custom design tokens |
| **Fonts** | `Poppins` (headings) + `Inter` (body) | Loaded via `next/font/google` for zero layout shift |
| **Database & Auth** | Firebase (Firestore + Auth + Storage) | Client SDK for Admin login & image uploads; Firebase Admin SDK in server routes & Server Components |
| **Validation** | Zod | Shared schemas for config-driven student form, admin CRUD, and AI payloads |
| **AI Layer** | Server-side Route Handlers (`/api/ai/*`) | Keys stored strictly in `.env.local`; rate-limited; grounded strictly in Firestore data |
| **Spam & Rate Limit** | Honeypot + timing check + sliding-window limiter | Optional Turnstile / reCAPTCHA v3 hook via env vars; Upstash-ready or in-memory limiter |
| **Notifications** | Server-side webhook + email adapter | Triggered on lead creation (`LEAD_WEBHOOK_URL` for WhatsApp/CRM + `RESEND_API_KEY` email placeholder) |
| **Deployment** | Vercel | `next/image` optimization, ISR/revalidation on published content, `sitemap.ts` & `robots.ts` |

> [!NOTE]
> **Local Development Fallback:** During Phase (b), public pages will read from a clean data-access layer that queries Firestore when Firebase Admin credentials are present, and falls back to typed local seed data (`src/data/seed/`) if `.env.local` is not yet configured. This lets you preview and test every page immediately before connecting your live Firebase project.

---

## 2. Design System Specification

- **Brand Palette:**
  - **Primary:** Deep Blue (`#0F3D7A` primary, `#1E40AF` interactive, `#0A2750` dark surface)
  - **Accent:** Vibrant Orange (`#EA580C` accessible CTA fill with white text ≥ 4.5:1, `#F97316` highlights, `#FFF7ED` soft tint)
  - **Neutrals:** Slate backgrounds (`#F8FAFC`), crisp white cards (`#FFFFFF`), borders (`#E2E8F0`), body text (`#0F172A` / `#475569`)
  - **Semantic:** Emerald (`#059669`) for verified/published/govt badges, Amber (`#D97706`) for pending review, Rose (`#E11D48`) for errors
- **Core Reusable Components (`src/components/`):**
  - `Navbar` (mobile drawer, domain mega-menu, search trigger, primary CTA)
  - `Footer` (domains, quick links, contact, privacy, disclaimer)
  - `CollegeCard` (thumbnail, verified/type badge, location, fee range, entrance exams, compare toggle, CTA)
  - `CourseCard` (duration, level, avg salary, domains, college count)
  - `FilterPanel` (responsive drawer on mobile + sticky sidebar on desktop)
  - `StepForm` (config-driven multi-step engine reading `src/config/counselling-form.ts`)
  - `CTABanner` & `StickyCounsellingBar` (mobile bottom bar + desktop floating trigger)
  - `CompareTray` (persistent bottom bar when 1–3 colleges are selected)
  - `StatusBadge`, `Breadcrumbs`, `Pagination`, `EmptyState`, `Skeletons`

---

## 3. Proposed Folder Structure

```text
campus-guide-india/
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── firestore.rules
├── firestore.indexes.json
├── README.md
├── scripts/
│   └── seed.ts                          # Idempotent Firestore seed script
└── src/
    ├── config/
    │   ├── site.ts                      # Brand name, colors, nav links, contact info
    │   └── counselling-form.ts          # Config-driven multi-step student form fields & validation rules
    ├── types/
    │   ├── domain.ts
    │   ├── course.ts
    │   ├── college.ts
    │   ├── exam.ts
    │   ├── lead.ts
    │   ├── blog.ts
    │   ├── user.ts
    │   └── form.ts
    ├── data/
    │   └── seed/                        # Typed realistic Indian Class-12 seed data
    │       ├── domains.ts
    │       ├── courses.ts
    │       ├── colleges.ts
    │       ├── exams.ts
    │       └── blogPosts.ts
    ├── lib/
    │   ├── firebase/
    │   │   ├── client.ts                # Firebase Web SDK (Auth + Storage)
    │   │   ├── admin.ts                 # Firebase Admin SDK (Firestore + Auth verification)
    │   │   └── session.ts               # Admin session cookie helpers & role guard
    │   ├── repositories/                # Unified DB access (Firestore + seed fallback)
    │   │   ├── colleges.ts
    │   │   ├── courses.ts
    │   │   ├── domains.ts
    │   │   ├── exams.ts
    │   │   ├── blog.ts
    │   │   ├── leads.ts
    │   │   └── analytics.ts
    │   ├── ai/
    │   │   ├── client.ts                # Server-only LLM wrapper (env-configured)
    │   │   ├── prompts.ts               # Strict grounding & draft prompt builders
    │   │   └── grounding.ts             # Retrieves relevant published records for chatbot/recommender
    │   ├── notifications/
    │   │   └── leadAlert.ts             # Email (Resend/SMTP) + WhatsApp/Webhook dispatcher
    │   ├── rate-limit.ts                # Sliding-window rate limiter for AI & lead endpoints
    │   ├── seo.ts                       # Metadata, Open Graph & JSON-LD schema.org builders
    │   └── utils.ts
    ├── components/
    │   ├── layout/
    │   │   ├── Navbar.tsx
    │   │   ├── Footer.tsx
    │   │   ├── Breadcrumbs.tsx
    │   │   └── StickyCounsellingBar.tsx
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Skeleton.tsx
    │   │   ├── EmptyState.tsx
    │   │   └── Pagination.tsx
    │   ├── cards/
    │   │   ├── CollegeCard.tsx
    │   │   ├── CourseCard.tsx
    │   │   ├── DomainCard.tsx
    │   │   └── BlogCard.tsx
    │   ├── colleges/
    │   │   ├── FilterPanel.tsx
    │   │   ├── CompareProvider.tsx
    │   │   ├── CompareTray.tsx
    │   │   ├── CollegeGallery.tsx
    │   │   └── FAQAccordion.tsx
    │   ├── forms/
    │   │   ├── StepForm.tsx             # Config-driven multi-step form renderer
    │   │   └── ContactForm.tsx
    │   ├── ai/
    │   │   ├── StudentChatbot.tsx       # Grounded floating student assistant
    │   │   └── CollegeRecommender.tsx   # Marks/stream/budget shortlist widget
    │   ├── sections/
    │   │   ├── HeroSearch.tsx
    │   │   ├── Testimonials.tsx
    │   │   └── CTABanner.tsx
    │   └── admin/
    │       ├── AdminShell.tsx
    │       ├── ContentStatusBadge.tsx
    │       ├── AIDraftPanel.tsx
    │       ├── LeadsTable.tsx
    │       └── AnalyticsOverview.tsx
    └── app/
        ├── layout.tsx
        ├── globals.css
        ├── not-found.tsx
        ├── error.tsx
        ├── loading.tsx
        ├── sitemap.ts
        ├── robots.ts
        ├── (public)/
        │   ├── page.tsx                 # Home
        │   ├── domains/
        │   │   ├── page.tsx
        │   │   └── [slug]/page.tsx
        │   ├── colleges/
        │   │   ├── page.tsx             # Filters, sort, pagination
        │   │   └── [slug]/page.tsx      # Full college profile + JSON-LD
        │   ├── courses/
        │   │   └── [slug]/page.tsx
        │   ├── compare/page.tsx         # Up to 3 colleges side-by-side
        │   ├── exams/page.tsx
        │   ├── blog/
        │   │   ├── page.tsx
        │   │   └── [slug]/page.tsx
        │   ├── counselling/
        │   │   ├── page.tsx
        │   │   └── success/page.tsx
        │   ├── about/page.tsx
        │   ├── contact/page.tsx
        │   └── privacy-policy/page.tsx
        ├── admin/
        │   ├── login/page.tsx
        │   ├── page.tsx                 # Analytics & quick actions
        │   ├── colleges/page.tsx        # CRUD + AI Draft panel
        │   ├── courses/page.tsx         # CRUD
        │   ├── domains/page.tsx         # CRUD
        │   ├── exams/page.tsx           # CRUD
        │   ├── blog/page.tsx            # CRUD
        │   └── leads/page.tsx           # Search, filter, status, CSV export
        └── api/
            ├── leads/route.ts           # POST lead (Zod + honeypot + notify)
            ├── analytics/view/route.ts  # Increment college viewCount
            ├── admin/
            │   ├── session/route.ts     # Verify Firebase ID token -> HTTP-only cookie
            │   ├── content/[collection]/route.ts
            │   └── leads/[id]/route.ts
            └── ai/
                ├── draft/route.ts       # Admin-only AI draft generator
                ├── chat/route.ts        # Grounded student Q&A
                └── recommend/route.ts   # Grounded college recommender
```

---

## 4. Firestore Data Model (Proposed Schema)

> Every content collection (`colleges`, `courses`, `domains`, `exams`, `blogPosts`) shares a strict publishing workflow: `status: "draft" | "pending_review" | "published"`. Public queries strictly filter `status == "published"`.

### 4.1 `domains`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID (matches `slug` or auto-ID) |
| `slug` | `string` | Unique URL slug (e.g. `engineering`, `medical`, `management`) |
| `name` | `string` | Display name (e.g. `Engineering & Technology`) |
| `tagline` | `string` | Short subtitle for cards & hero |
| `description` | `string` | Overview copy |
| `icon` | `string` | Icon key (e.g. `cpu`, `stethoscope`, `briefcase`) |
| `popularStreams` | `string[]` | Eligible Class 12 streams (e.g. `["PCM", "PCMB"]`) |
| `featured` | `boolean` | Show on Home popular domains grid |
| `displayOrder` | `number` | Sort priority |
| `status` | `"draft" \| "pending_review" \| "published"` | Content lifecycle state |
| `seo` | `{ title: string; description: string }` | Custom meta tags |
| `createdAt` | `Timestamp` | Creation timestamp |
| `updatedAt` | `Timestamp` | Last edit timestamp |

### 4.2 `courses`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID |
| `slug` | `string` | Unique URL slug (e.g. `btech-computer-science`) |
| `name` | `string` | Full course title (e.g. `B.Tech in Computer Science & Engineering`) |
| `shortName` | `string` | Short label (e.g. `B.Tech CSE`) |
| `domainId` | `string` | Reference to `domains.id` |
| `domainSlug` | `string` | Denormalized for fast URL & filter queries |
| `degreeLevel` | `"UG" \| "Diploma" \| "Integrated"` | Post-Class 12 degree level |
| `duration` | `string` | e.g. `4 Years (8 Semesters)` |
| `overview` | `string` | Detailed overview (supports AI draft review) |
| `eligibility` | `string` | Class 12 stream & minimum % requirements |
| `subjects` | `string[]` | Core subjects covered |
| `careers` | `string[]` | Career roles / job profiles |
| `salaryRange` | `{ minLPA: number; maxLPA: number; currency: "INR"; note?: string }` | Typical starting package range |
| `acceptedExamIds` | `string[]` | Entrance exam IDs |
| `faqs` | `{ question: string; answer: string }[]` | Course FAQs |
| `status` | `"draft" \| "pending_review" \| "published"` | Content lifecycle state |
| `aiDraft` | `{ summary?: string; overview?: string; faqs?: { question: string; answer: string }[]; generatedAt?: Timestamp }` | Pending AI-generated draft awaiting admin approval |
| `seo` | `{ title: string; description: string }` | Custom meta tags |
| `createdAt` | `Timestamp` | Creation timestamp |
| `updatedAt` | `Timestamp` | Last updated timestamp |

### 4.3 `colleges`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID |
| `slug` | `string` | Unique URL slug (e.g. `vit-vellore`) |
| `name` | `string` | Official college name |
| `shortName` | `string` | Abbreviation (e.g. `VIT Vellore`) |
| `tagline` | `string` | One-line highlight |
| `overview` | `string` | Rich overview description |
| `highlights` | `string[]` | Key bullet points (NAAC, NIRF, campus size) |
| `ownership` | `"government" \| "private" \| "deemed" \| "public_private"` | Maps to govt/private filter |
| `establishedYear` | `number` | Year founded |
| `accreditation` | `string[]` | e.g. `["NAAC A++", "UGC", "AICTE"]` |
| `nirfRank` | `number \| null` | Optional NIRF rank |
| `location` | `{ city: string; state: string; address: string; pincode?: string }` | Geographic data |
| `domainIds` | `string[]` | Domains offered (for fast `array-contains` queries) |
| `courseIds` | `string[]` | Linked `courses.id` list |
| `courseOfferings` | `{ courseId: string; courseName: string; courseSlug: string; annualFeeINR: number; totalFeeINR: number; seats?: number; duration: string; eligibility: string }[]` | Structured per-course fee & seat data |
| `minAnnualFeeINR` | `number` | Denormalized min annual fee for range filtering & sorting |
| `maxAnnualFeeINR` | `number` | Denormalized max annual fee |
| `examIds` | `string[]` | Accepted entrance exam IDs |
| `examNames` | `string[]` | Denormalized exam short names (e.g. `["JEE Main", "VITEEE"]`) |
| `eligibilitySummary` | `string` | General Class 12 eligibility rules |
| `admissionProcess` | `string[]` | Step-by-step admission timeline |
| `cutoffs` | `{ examName: string; year: number; category: string; scoreOrRank: string; courseName?: string }[]` | Structured cutoff table |
| `placements` | `{ year: number; averagePackageLPA: number; highestPackageLPA: number; placementRatePercent?: number; topRecruiters: string[] }` | Placement statistics |
| `thumbnailUrl` | `string` | Primary card image (Firebase Storage or static asset) |
| `gallery` | `{ url: string; caption?: string }[]` | Campus photos |
| `faqs` | `{ question: string; answer: string }[]` | Published FAQs (used in FAQPage schema.org) |
| `featured` | `boolean` | Show in Home featured colleges |
| `viewCount` | `number` | Incremented on detail page views |
| `status` | `"draft" \| "pending_review" \| "published"` | Content lifecycle state |
| `aiDraft` | `{ overview?: string; summary?: string; faqs?: { question: string; answer: string }[]; generatedAt?: Timestamp }` | Stored separately until admin clicks "Approve & Move to Main" |
| `lastUpdatedAt` | `Timestamp` | Displayed publicly as "Last updated" date |
| `publishedAt` | `Timestamp \| null` | First publish timestamp |
| `seo` | `{ title: string; description: string }` | Custom meta tags |
| `createdAt` | `Timestamp` | Creation timestamp |

### 4.4 `exams`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID |
| `slug` | `string` | Unique URL slug (e.g. `jee-main`, `neet-ug`, `cuet-ug`) |
| `name` | `string` | Short name (e.g. `JEE Main 2027`) |
| `fullName` | `string` | Official full exam name |
| `conductingBody` | `string` | e.g. `NTA` |
| `domainIds` | `string[]` | Relevant domains |
| `level` | `"National" \| "State" \| "University"` | Exam scope |
| `mode` | `"Online (CBT)" \| "Offline (Pen & Paper)" \| "Hybrid"` | Exam mode |
| `eligibility` | `string` | Class 12 criteria |
| `importantDates` | `{ registrationStart?: string; registrationEnd?: string; examDate?: string; resultDate?: string; cycleNote?: string }` | Structured dates (never invented by AI) |
| `officialWebsite` | `string` | Verified `.gov.in` / official URL |
| `description` | `string` | Short summary |
| `status` | `"draft" \| "pending_review" \| "published"` | Content lifecycle state |
| `lastUpdatedAt` | `Timestamp` | Last verified date |
| `createdAt` | `Timestamp` | Creation timestamp |

### 4.5 `leads`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID |
| `name` | `string` | Student full name |
| `phone` | `string` | 10-digit Indian mobile number |
| `email` | `string` | Email address |
| `city` | `string` | Current city |
| `state` | `string` | Current state |
| `stream` | `string` | e.g. `PCM`, `PCB`, `Commerce`, `Arts/Humanities` |
| `board` | `string` | e.g. `CBSE`, `ICSE`, `State Board`, `IB/Cambridge` |
| `percentage12th` | `number \| null` | Class 12 percentage (or expected %) |
| `entranceExams` | `string` | Exams appeared & scores/ranks |
| `interestedDomain` | `string` | Selected domain slug/name |
| `interestedCourse` | `string` | Optional preferred course |
| `preferredCities` | `string[]` | Preferred study cities |
| `budgetRange` | `string` | e.g. `Under ₹2L/year`, `₹2L–₹5L/year`, `₹5L+/year` |
| `callbackPreference` | `string` | e.g. `Morning (10 AM–1 PM)`, `Afternoon`, `Evening` |
| `consentGiven` | `boolean` | Explicit consent checkbox (`true`) |
| `customFields` | `Record<string, string \| string[] \| boolean \| number>` | Stores any extra fields you add later via `counselling-form.ts` without schema migrations |
| `status` | `"new" \| "contacted" \| "converted"` | Lead pipeline status |
| `sourcePage` | `string` | Page/college where the student clicked CTA |
| `assignedTo` | `string \| null` | Optional counsellor uid/name |
| `notes` | `string` | Internal admin counselling notes |
| `notificationSent` | `boolean` | Tracks whether webhook/email alert succeeded |
| `createdAt` | `Timestamp` | Submission timestamp |
| `updatedAt` | `Timestamp` | Last status update timestamp |

### 4.6 `blogPosts`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID |
| `slug` | `string` | Unique URL slug |
| `title` | `string` | Article headline |
| `excerpt` | `string` | Card summary |
| `content` | `string` | Markdown / structured article body |
| `coverImageUrl` | `string` | Header image |
| `category` | `string` | e.g. `Admissions`, `Career Guidance`, `Exam Prep` |
| `tags` | `string[]` | Topic tags |
| `domainIds` | `string[]` | Related domains |
| `authorName` | `string` | Author display name |
| `readTimeMinutes` | `number` | Estimated read time |
| `status` | `"draft" \| "pending_review" \| "published"` | Content lifecycle state |
| `publishedAt` | `Timestamp \| null` | Publish date |
| `updatedAt` | `Timestamp` | Last updated date |
| `seo` | `{ title: string; description: string }` | Custom meta tags |
| `createdAt` | `Timestamp` | Creation timestamp |

### 4.7 `users` (Admin & Counsellor Accounts)
| Field | Type | Description |
|---|---|---|
| `uid` | `string` | Document ID matching Firebase Auth `uid` |
| `email` | `string` | Admin email |
| `displayName` | `string` | Full name |
| `role` | `"super_admin" \| "editor" \| "counsellor"` | RBAC role (`counsellor` can manage leads; `editor` can manage content; `super_admin` has full access) |
| `active` | `boolean` | Allow-list flag checked on login & API calls |
| `createdAt` | `Timestamp` | Account creation timestamp |
| `lastLoginAt` | `Timestamp \| null` | Last admin sign-in |

### 4.8 Supporting Collection (Recommended): `analyticsDaily`
| Field | Type | Description |
|---|---|---|
| `date` | `string` | Document ID (`YYYY-MM-DD`) |
| `leadsCount` | `number` | Atomic counter incremented when a lead is created |
| `collegeViews` | `Record<string, number>` | Map of `collegeId -> views` for fast daily/7-day analytics without scanning full `leads` or `colleges` collections |

---

## 5. Complete Page & API Route List

### Public Pages
- `/` — Home (Hero + smart search, popular domains, featured colleges, AI recommender teaser, testimonials, sticky "Get free counselling" bar)
- `/domains` — All career domains after Class 12
- `/domains/[slug]` — Domain overview, related courses, exams, and top colleges in that domain
- `/colleges` — Filterable college directory (domain, course, state/city, fee range, govt/private, entrance exam), sorting, pagination, compare selection
- `/colleges/[slug]` — Full college detail (overview, courses & fees, eligibility, admission process, cutoffs, placements, gallery, FAQs, "Last updated" date, counselling CTA, JSON-LD)
- `/courses/[slug]` — Course guide (overview, duration, subjects, careers, salary range, colleges offering it)
- `/compare` — Side-by-side comparison of up to 3 colleges (fees, ownership, NAAC/NIRF, placements, cutoffs, exams)
- `/exams` — Entrance exams directory with filter by domain/level, dates, eligibility, official links
- `/blog` — Guidance articles with category filter
- `/blog/[slug]` — Article reader with related CTA
- `/counselling` — Config-driven multi-step student counselling form
- `/counselling/success` — Confirmation page with next steps & timeline
- `/about` — About Campus Guide.india & counselling methodology
- `/contact` — Contact details + general inquiry form
- `/privacy-policy` — Student data & DPDP-aligned privacy policy

### Admin Pages (Protected via Firebase Auth + `users` allow-list)
- `/admin/login` — Email/password Firebase Auth sign-in
- `/admin` — Overview dashboard (leads per day, leads by status, top viewed colleges, pending review queue)
- `/admin/colleges` — College CRUD, status workflow (`draft` / `pending_review` / `published`), and **AI Draft Panel**
- `/admin/courses` — Course CRUD + AI Draft support
- `/admin/domains` — Domain CRUD
- `/admin/exams` — Exam CRUD
- `/admin/blog` — Blog post CRUD (Markdown preview + status workflow)
- `/admin/leads` — Search, filter by status/domain/date, status update (`new` / `contacted` / `converted`), notes, CSV export

### Server-Only API Routes
- `POST /api/leads` — Validates Zod schema, checks honeypot & rate limit, saves to `leads`, increments `analyticsDaily`, triggers webhook/email notification
- `POST /api/analytics/view` — Increments `colleges.viewCount` and `analyticsDaily`
- `POST /api/admin/session` & `DELETE /api/admin/session` — Exchanges Firebase ID token for verified HTTP-only session cookie
- `GET/POST/PATCH/DELETE /api/admin/content/[collection]` — Verified admin CRUD with role & Zod validation
- `PATCH /api/admin/leads/[id]` & `GET /api/admin/leads/export` — Lead status updates & CSV export
- `POST /api/ai/draft` — Admin-only; generates description, summary, and FAQs from structured college/course fields and saves to `aiDraft` (`status: "draft"`). Never auto-publishes
- `POST /api/ai/chat` — Public rate-limited student Q&A grounded strictly in published database records; refuses to guess fees/cutoffs/dates and directs to `/counselling` when missing
- `POST /api/ai/recommend` — Public rate-limited recommender taking stream, 12th %, exam score, interests, and budget to return a grounded shortlist with reasons

---

## 6. Phased Build Schedule

1. **Phase (a): Setup & Design System** — Initialize Next.js + TS + Tailwind, configure fonts/tokens, build core UI components, layout shell (`Navbar`, `Footer`, `StickyCounsellingBar`), error/loading/404 pages.
2. **Phase (b): Public Pages & Seed Data** — Build TypeScript types, realistic Indian Class-12 seed data, repository layer, and all public pages (`/`, `/domains`, `/colleges`, `/courses`, `/compare`, `/exams`, `/blog`, `/about`, `/contact`, `/privacy-policy`).
3. **Phase (c): Counselling Form & Firestore** — Build `src/config/counselling-form.ts`, `StepForm`, Zod validation, honeypot spam protection, Firebase Client/Admin SDK setup, `/api/leads` + webhook/email alert placeholder, Firestore rules, and `npm run seed` script.
4. **Phase (d): Admin Dashboard** — Firebase Auth login + session guard, CRUD panels for all 5 content collections with `draft` / `pending_review` / `published` statuses, Leads table with search/filter/status/CSV export, and basic analytics.
5. **Phase (e): Server-Side AI Features** — Rate limiter, AI Draft panel in `/admin/colleges`, grounded Student Chatbot widget, and grounded College Recommender.
6. **Phase (f): SEO, Performance & Polish** — Per-page metadata & Open Graph, `sitemap.ts`, `robots.ts`, `schema.org` JSON-LD (`CollegeOrUniversity`, `Course`, `FAQPage`, `Article`), image & mobile performance polish, and complete `README.md`.
