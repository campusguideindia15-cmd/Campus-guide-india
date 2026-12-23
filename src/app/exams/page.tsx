import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, ExternalLink, Laptop } from "lucide-react";
import { getPublishedExams } from "@/lib/repositories/exams";
import { getPublishedDomains } from "@/lib/repositories/domains";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const exams = await getPublishedExams();
  return buildPageMetadata({
    title: "Entrance Exams After Class 12 — Dates, Eligibility & Links",
    description:
      "Browse major Indian undergraduate entrance exams including JEE Main, NEET UG, CUET UG, CLAT, IPMAT, UCEED, BITSAT, and COMEDK.",
    path: "/exams",
    isSample: exams.some((e) => e.isSample),
  });
}

interface ExamsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ExamsPage({ searchParams }: ExamsPageProps) {
  const sp = await searchParams;
  const domainFilter = typeof sp.domain === "string" ? sp.domain : "";

  const [exams, domains] = await Promise.all([
    getPublishedExams(),
    getPublishedDomains(),
  ]);

  const domainMap = new Map(domains.map((d) => [d.id, d]));
  const filteredExams = domainFilter
    ? exams.filter((ex) =>
        ex.domainIds.some((id) => domainMap.get(id)?.slug === domainFilter)
      )
    : exams;

  const hasSample = exams.some((e) => e.isSample);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Entrance Exams" }]} />

      <div className="max-w-3xl">
        <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Entrance Exams After Class 12
        </h1>
        <p className="mt-2.5 text-base text-slate-600">
          Track exam scope, mode, eligibility criteria, approximate application
          cycles, and official portals for major Indian undergraduate tests.
        </p>
      </div>

      {/* Domain Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/exams"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            !domainFilter
              ? "border-brand-blue-800 bg-brand-blue-800 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          All Domains
        </Link>
        {domains.map((dom) => (
          <Link
            key={dom.id}
            href={`/exams?domain=${encodeURIComponent(dom.slug)}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              domainFilter === dom.slug
                ? "border-brand-blue-800 bg-brand-blue-800 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {dom.name}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        <SampleDataNotice
          visible={hasSample}
          context="entrance exam dates and schedules"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredExams.map((exam) => (
          <article
            key={exam.id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="blue">{exam.level}</Badge>
                <Badge variant="neutral">
                  <Laptop className="h-3 w-3" aria-hidden="true" />
                  {exam.mode}
                </Badge>
              </div>
              {exam.isSample ? <Badge variant="sample">Sample Data</Badge> : null}
            </div>

            <h2 className="mt-3 font-heading text-xl font-bold text-slate-900">
              {exam.name}
            </h2>
            <p className="text-xs font-medium text-slate-500">
              {exam.fullName} • {exam.conductingBody}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {exam.description}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
              <div>
                <dt className="flex items-center gap-1 text-slate-500">
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  Registration
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {exam.importantDates.registrationStart || "TBA"} –{" "}
                  {exam.importantDates.registrationEnd || "TBA"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Typical Exam Window</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {exam.importantDates.examDate || "TBA"}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-xs text-slate-600">
              <strong>Eligibility:</strong> {exam.eligibility}
            </p>

            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-5">
              <Link
                href={`/colleges?exam=${encodeURIComponent(exam.slug)}`}
                className="text-xs font-semibold text-brand-orange-700 hover:underline"
              >
                Colleges accepting {exam.name}
              </Link>
              <a
                href={exam.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:underline"
              >
                Official Website
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14">
        <CTABanner primaryHref="/counselling?sourcePage=/exams" />
      </div>
    </div>
  );
}
