import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ExternalLink } from "lucide-react";
import {
  getDomainBySlug,
  getPublishedDomains,
} from "@/lib/repositories/domains";
import { getPublishedCourses } from "@/lib/repositories/courses";
import { getPublishedColleges } from "@/lib/repositories/colleges";
import { getPublishedExams } from "@/lib/repositories/exams";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CourseCard } from "@/components/cards/CourseCard";
import { FeaturedCollegesGrid } from "@/components/colleges/FeaturedCollegesGrid";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateStaticParams() {
  const domains = await getPublishedDomains();
  return domains.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const domain = await getDomainBySlug(slug);
  if (!domain) return { title: "Domain Not Found" };
  return buildPageMetadata({
    title: domain.seo.title || domain.name,
    description: domain.seo.description || domain.tagline,
    path: `/domains/${domain.slug}`,
    isSample: Boolean(domain.isSample),
  });
}

export default async function DomainDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [domain, allCourses, allColleges, allExams] = await Promise.all([
    getDomainBySlug(slug),
    getPublishedCourses(),
    getPublishedColleges(),
    getPublishedExams(),
  ]);

  if (!domain) notFound();

  const domainCourses = allCourses.filter((c) => c.domainId === domain.id);
  const domainColleges = allColleges.filter((c) =>
    c.domainIds.includes(domain.id)
  );
  const domainExams = allExams.filter((e) => e.domainIds.includes(domain.id));

  const hasSample =
    Boolean(domain.isSample) ||
    domainColleges.some((c) => c.isSample) ||
    domainCourses.some((c) => c.isSample);

  const breadcrumbLd = !domain.isSample
    ? buildBreadcrumbJsonLd([
        { name: "Domains", path: "/domains" },
        { name: domain.name, path: `/domains/${domain.slug}` },
      ])
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {breadcrumbLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      ) : null}
      <Breadcrumbs
        items={[{ label: "Domains", href: "/domains" }, { label: domain.name }]}
      />

      <header className="rounded-3xl bg-gradient-to-br from-brand-blue-950 to-brand-blue-800 p-6 text-white sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          {domain.popularStreams.map((stream) => (
            <Badge
              key={stream}
              variant="blue"
              className="border-white/20 bg-white/15 text-white"
            >
              Eligible: {stream}
            </Badge>
          ))}
          {domain.isSample ? <Badge variant="sample">Sample Data</Badge> : null}
        </div>
        <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">
          {domain.name}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-200">
          {domain.description}
        </p>
      </header>

      <div className="mt-6">
        <SampleDataNotice
          visible={hasSample}
          context="courses, colleges, and exam timelines in this domain"
        />
      </div>

      {/* Courses */}
      <section className="mt-8">
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Popular Courses in {domain.name}
        </h2>
        {domainCourses.length > 0 ? (
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {domainCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-600">
            Course guides for this domain are being updated.
          </p>
        )}
      </section>

      {/* Entrance Exams */}
      {domainExams.length > 0 ? (
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Key Entrance Exams
            </h2>
            <Link
              href="/exams"
              className="text-sm font-semibold text-brand-blue-800 hover:underline"
            >
              All Exams
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {domainExams.map((exam) => (
              <div
                key={exam.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold text-slate-900">
                    {exam.name}
                  </h3>
                  <Badge variant="blue">{exam.level}</Badge>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {exam.conductingBody} • {exam.mode}
                </p>
                <p className="mt-2.5 text-sm text-slate-600">
                  {exam.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-brand-orange-600" aria-hidden="true" />
                    Exam window: {exam.importantDates.examDate || "Check portal"}
                  </span>
                  <a
                    href={exam.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-brand-blue-800 hover:underline"
                  >
                    Official Site
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Colleges */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Colleges Offering {domain.name}
          </h2>
          <Link
            href={`/colleges?domain=${encodeURIComponent(domain.slug)}`}
            className="text-sm font-semibold text-brand-blue-800 hover:underline"
          >
            Filter in Directory
          </Link>
        </div>
        <div className="mt-5">
          <FeaturedCollegesGrid colleges={domainColleges} />
        </div>
      </section>

      <div className="mt-14">
        <CTABanner
          primaryHref={`/counselling?sourcePage=${encodeURIComponent(`/domains/${domain.slug}`)}`}
        />
      </div>
    </div>
  );
}
