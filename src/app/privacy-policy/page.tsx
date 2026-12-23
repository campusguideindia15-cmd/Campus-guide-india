import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Campus Guide.india handles student counselling leads, cookies/analytics, college view tracking, and chatbot logs.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-10">
        <div>
          <Badge variant="amber">Draft for Legal Review</Badge>
          <h1 className="mt-3 font-heading text-3xl font-bold text-slate-900">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Policy Version: {siteConfig.consent.version} • Applicable to{" "}
            {siteConfig.name}
          </p>
        </div>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            1. Student Counselling Leads &amp; Contact Enquiries
          </h2>
          <p className="mt-2">
            When you submit the multi-step counselling form, we collect your
            name, phone number, email address, city/state, Class 12 stream,
            board, percentage, entrance exam scores, preferred cities, budget
            range, callback preference, and explicit consent metadata (
            <code>consentTimestamp</code> and <code>consentVersion</code>).
            Phone numbers are checked for prior inquiries so counsellors have
            accurate context.
          </p>
          <p className="mt-2">
            When you submit the Contact Us form, we collect your name, email
            address, optional phone number, message, and source page. Both
            counselling leads and contact enquiries are stored in
            server-restricted databases inaccessible to public browsers.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            2. Service Providers &amp; Hosting
          </h2>
          <p className="mt-2">
            Depending on configured features, we use third-party infrastructure
            to operate the platform: Firebase (Firestore and Authentication) for
            database storage and admin access control, Upstash Redis for rate
            limiting and view deduplication, Google Gemini API for AI-assisted
            chat and college recommendations, and Vercel for web hosting and
            scheduled tasks. When configured by the operator, lead notifications
            may be sent via email (Resend) or a webhook, and error diagnostics
            may be sent to Sentry without personal contact fields.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            3. Cookies &amp; Optional Analytics
          </h2>
          <p className="mt-2">
            Essential browser storage preserves your college comparison list
            and cookie preference. Optional analytics scripts (Google Analytics
            4 and Meta Pixel, when enabled) load only after you click
            &ldquo;Accept Analytics&rdquo; on the cookie consent banner.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            4. Deduplicated View Tracking
          </h2>
          <p className="mt-2">
            To measure which colleges students explore most, college detail
            pages record aggregate view counts using a daily salted one-way
            IP hash in Redis for temporary deduplication (6-hour window). Raw
            IP addresses are not stored in our database.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            5. AI Chatbot Logs (90-Day Retention Target)
          </h2>
          <p className="mt-2">
            Questions asked in our student AI assistant are logged to help our
            editorial team identify missing college information and detect abuse.
            Phone numbers, email addresses, and self-reported names are masked
            automatically before logging. Logs are written with a 90-day
            expiration timestamp (<code>expiresAt</code>) for Firestore TTL
            cleanup alongside a scheduled daily cleanup endpoint that deletes
            records older than 90 days.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            6. Data Access, Correction &amp; Deletion
          </h2>
          <p className="mt-2">
            You may withdraw consent or request correction or deletion of your
            counselling lead or contact enquiry record by emailing{" "}
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="font-semibold text-brand-blue-800 underline"
            >
              {siteConfig.contact.email}
            </a>{" "}
            or calling{" "}
            <a
              href={`tel:${siteConfig.contact.phoneDisplay.replace(/\s+/g, "")}`}
              className="font-semibold text-brand-blue-800 underline"
            >
              {siteConfig.contact.phoneDisplay}
            </a>
            . Requests are reviewed and processed manually by our team.
          </p>
        </section>
      </div>
    </div>
  );
}
