import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  PhoneCall,
} from "lucide-react";
import {
  getCourseBySlug,
  getPublishedCourses,
} from "@/lib/repositories/courses";
import { getPublishedColleges } from "@/lib/repositories/colleges";
import { getPublishedExams } from "@/lib/repositories/exams";
import {
  buildBreadcrumbJsonLd,
  buildCourseJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { FeaturedCollegesGrid } from "@/components/colleges/FeaturedCollegesGrid";
import { FAQAccordion } from "@/components/colleges/FAQAccordion";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateStaticParams() {
  const courses = await getPublishedCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Course Not Found" };
  return buildPageMetadata({
    title: course.seo.title || course.name,
    description: course.seo.description || course.overview,
    path: `/courses/${course.slug}`,
    isSample: Boolean(course.isSample),
  });
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, allColleges, allExams] = await Promise.all([
    getCourseBySlug(slug),
    getPublishedColleges(),
    getPublishedExams(),
  ]);

  if (!course) notFound();

  const offeringColleges = allColleges.filter(
    (col) =>
      col.courseIds.includes(course.id) ||
      col.courseOfferings.some((o) => o.courseSlug === course.slug)
  );
  const relatedExams = allExams.filter((ex) =>
    course.acceptedExamIds.includes(ex.id)
  );
  const sourcePath = `/courses/${course.slug}`;
  const courseLd = buildCourseJsonLd(course);
  const faqLd = buildFaqJsonLd(course.faqs, course.isSample);
  const breadcrumbLd = !course.isSample
    ? buildBreadcrumbJsonLd([
        { name: "Domains", path: "/domains" },
        { name: course.shortName, path: sourcePath },
      ])
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {courseLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(courseLd) }}
        />
      ) : null}
      {faqLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      ) : null}
      {breadcrumbLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      ) : null}
      <Breadcrumbs
        items={[
          { label: "Domains", href: "/domains" },
          {
            label: course.domainSlug.replace("-", " "),
            href: `/domains/${course.domainSlug}`,
          },
          { label: course.shortName },
        ]}
      />

      <SampleDataNotice
        visible={Boolean(course.isSample)}
        context="course salary ranges, subjects, and offering colleges"
      />

      {/* Header */}
      <header className="rounded-3xl bg-gradient-to-br from-brand-blue-950 to-brand-blue-800 p-6 text-white sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="blue"
            className="border-white/20 bg-white/15 text-white"
          >
            {course.degreeLevel} Degree
          </Badge>
          {course.isSample ? <Badge variant="sample">Sample Data</Badge> : null}
        </div>
        <h1 className="mt-3 font-heading text-3xl font-bold sm:text-4xl">
          {course.name}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-200">
          {course.overview}
        </p>

        <div className="mt-6 grid gap-4 rounded-2xl bg-white/10 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-brand-orange-500" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-300">Duration</p>
              <p className="text-sm font-semibold">{course.duration}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <IndianRupee
              className="h-5 w-5 text-brand-orange-500"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs text-slate-300">Typical Starting Salary</p>
              <p className="text-sm font-semibold">
                ₹{course.salaryRange.minLPA} – ₹{course.salaryRange.maxLPA} LPA
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <GraduationCap
              className="h-5 w-5 text-brand-orange-500"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs text-slate-300">Eligibility</p>
              <p className="text-sm font-semibold line-clamp-2">
                {course.eligibility}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href={`/counselling?sourcePage=${encodeURIComponent(
              sourcePath
            )}&course=${encodeURIComponent(course.shortName)}`}
          >
            <Button variant="accent" size="md">
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Get Guidance for {course.shortName}
            </Button>
          </Link>
        </div>
      </header>

      {/* Core Details */}
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Key Subjects Covered
          </h2>
          <ul className="mt-4 space-y-2.5">
            {course.subjects.map((sub) => (
              <li
                key={sub}
                className="flex items-center gap-2.5 text-sm text-slate-700"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-brand-blue-800"
                  aria-hidden="true"
                />
                <span>{sub}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-slate-900">
            <Briefcase
              className="h-5 w-5 text-brand-orange-600"
              aria-hidden="true"
            />
            Career Paths &amp; Job Roles
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {course.careers.map((career) => (
              <Badge key={career} variant="blue" className="px-3 py-1 text-sm">
                {career}
              </Badge>
            ))}
          </div>

          {relatedExams.length > 0 ? (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Common Entrance Exams
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {relatedExams.map((ex) => (
                  <Link key={ex.id} href="/exams">
                    <Badge variant="orange">{ex.name}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {/* Colleges Offering This Course */}
      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Colleges Offering {course.shortName}
        </h2>
        <div className="mt-5">
          {offeringColleges.length > 0 ? (
            <FeaturedCollegesGrid colleges={offeringColleges} />
          ) : (
            <p className="text-sm text-slate-600">
              No colleges linked yet for this course. Speak with a counsellor for
              personalized campus recommendations.
            </p>
          )}
        </div>
      </section>

      {course.faqs.length > 0 ? (
        <section className="mt-12">
          <h2 className="mb-4 font-heading text-2xl font-bold text-slate-900">
            Course FAQs
          </h2>
          <FAQAccordion faqs={course.faqs} />
        </section>
      ) : null}

      <div className="mt-14">
        <CTABanner
          primaryHref={`/counselling?sourcePage=${encodeURIComponent(sourcePath)}`}
        />
      </div>
    </div>
  );
}
