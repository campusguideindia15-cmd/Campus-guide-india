import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description: `Terms of Use for ${siteConfig.name} student guidance, college directories, and AI tools.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Terms of Use" }]} />

      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-10">
        <div>
          <Badge variant="amber">Draft for Legal Review</Badge>
          <h1 className="mt-3 font-heading text-3xl font-bold text-slate-900">
            Terms of Use
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Version: {siteConfig.consent.version} • {siteConfig.name}
          </p>
        </div>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            1. Scope of Guidance Services
          </h2>
          <p className="mt-2">
            {siteConfig.name} provides informational college directories,
            course guides, comparison tools, and educational counselling
            assistance for Class 12 students and parents. We are not an
            official university, exam conducting body, or statutory admission
            authority.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            2. Accuracy &amp; Verification Responsibility
          </h2>
          <p className="mt-2">
            Tuition fees, seat matrices, eligibility rules, entrance exam dates,
            and cutoffs change frequently. Users must verify all critical dates
            and fee circulars directly on official university and NTA/MCC/JoSAA
            websites before submitting applications or paying fees.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            3. No Admission Guarantees
          </h2>
          <p className="mt-2">
            Counselling recommendations, AI assistant responses, and college
            shortlists are advisory only. {siteConfig.name} makes no guarantee of
            admission, seat allotment, or scholarship award at any institution.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-bold text-slate-900">
            4. Acceptable Use
          </h2>
          <p className="mt-2">
            Automated scraping, rate-limit circumvention, prompt-injection
            attempts against AI tools, or submission of false student inquiry
            records are prohibited.
          </p>
        </section>
      </div>
    </div>
  );
}
