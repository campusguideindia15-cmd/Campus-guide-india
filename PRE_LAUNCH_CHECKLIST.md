# Campus Guide.india — Pre-Launch Checklist

Complete every item below before pointing students or paid ads to your production domain.

---

## 1. Data & Content Hygiene
- [ ] Delete all documents with `isSample: true` across `domains`, `courses`, `colleges`, `exams`, and `blogPosts` in Firestore.
- [ ] Confirm `DISABLE_SAMPLE_FALLBACK=true` is set in Vercel Production environment variables.
- [ ] Verify every published college's tuition fees, seat counts, eligibility, entrance exams, cutoffs, placement years, and `lastUpdatedAt` date against official university websites.
- [ ] Verify `/sitemap.xml` lists only real, published, non-sample URLs and excludes `/admin` and `/api`.
- [ ] Verify `/robots.txt` disallows `/admin` and `/api/`.

## 2. Legal & Compliance Review
- [ ] Have legal counsel review and remove the **"Draft for Legal Review"** badges on:
  - `/privacy-policy`
  - `/terms`
  - `/disclaimer`
- [ ] Verify `siteConfig.consent.version` and `siteConfig.contact` details (`email`, `phoneDisplay`, `NEXT_PUBLIC_WHATSAPP_NUMBER`) in `src/config/site.ts`.
- [ ] Verify Cookie Consent Banner blocks GA4 / Meta Pixel until **"Accept Analytics"** is clicked.

## 3. Firebase Security Rules & Auth Verification
- [ ] Deploy `firestore.rules` and `firestore.indexes.json` to the production Firebase project.
- [ ] Test in **Firebase Rules Playground**:
  - Unauthenticated `get`/`list`/`write` on `/leads/{id}` → **DENIED**
  - Unauthenticated `get` on `/colleges/{id}` where `status == 'draft'` → **DENIED**
  - Unauthenticated `get` on `/colleges/{id}` where `status == 'published'` → **ALLOWED**
  - Client `create`/`update`/`delete` on `/colleges/{id}`, `/users/{id}`, `/auditLogs/{id}`, `/chatbotLogs/{id}` → **DENIED**
- [ ] Add production domain to **Firebase Auth → Settings → Authorized Domains**.
- [ ] Test all 3 admin roles end-to-end:
  - `super_admin`: full access (content, bulk import, AI drafts, leads CRM, audit logs, chatbot logs).
  - `editor`: can manage content, bulk import, AI drafts; blocked (`403` / redirected) from `/admin/leads` and `/api/admin/leads/*`.
  - `counsellor`: can manage leads & export CSV; blocked from `/admin/colleges`, `/admin/import`, and `/api/admin/content/*`.
- [ ] Confirm deactivated admin user (`users/{uid}.active = false`) is immediately blocked on `/admin` and API routes.

## 4. Lead Form, Notifications & CSV Export
- [ ] Submit a real test lead on `/counselling?sourcePage=/colleges/<slug>` and confirm:
  - Saved to Firestore `leads` with `consentTimestamp`, `consentVersion`, `status: "new"`, and `sourcePage`.
  - Duplicate phone test flags `isDuplicatePhone: true`.
  - `LEAD_WEBHOOK_URL` (WhatsApp/CRM) and/or Resend email alert arrives immediately (`notificationSent: true`).
  - No full phone numbers or emails appear in Vercel server logs.
- [ ] Export leads from `/admin/leads` and confirm cells starting with `=`, `+`, `-`, `@` are prefixed with `'` in the downloaded `.csv`.

## 5. AI Guardrails, TTL & Rate Limiting
- [ ] Confirm `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set in Production.
- [ ] Confirm `GEMINI_API_KEY` has NO `NEXT_PUBLIC_` prefix and `AI_DAILY_REQUEST_CAP` is set.
- [ ] Verify Firestore TTL policy is active on `chatbotLogs.expiresAt` AND Vercel Cron `/api/cron/cleanup-chat-logs` has `CRON_SECRET` set.
- [ ] Run `npx tsx scripts/test-ai-safety.ts` against production/staging keys.

## 6. Backups, Monitoring, Budget Alerts & HTTPS
- [ ] Configure scheduled daily **Firestore automated exports** to a Google Cloud Storage bucket (`gcloud firestore schedules create` or Cloud Scheduler).
- [ ] Set **Google Cloud Billing budget alerts** (50%, 80%, 100%) covering Firestore reads/writes and Gemini API spend.
- [ ] Set **Upstash Redis** usage alert / plan limit.
- [ ] Configure `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` for error monitoring.
- [ ] Connect custom domain in Vercel, verify automatic HTTPS + HSTS, and re-run **Mobile Lighthouse** on `/`, `/colleges`, and `/colleges/<slug>` (target **90+**).
