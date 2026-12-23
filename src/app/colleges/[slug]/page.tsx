import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  MapPin,
  PhoneCall,
  TrendingUp,
} from "lucide-react";
import {
  getCollegeBySlug,
  getPublishedColleges,
} from "@/lib/repositories/colleges";
import { formatDisplayDate, formatFeeRange, formatINR } from "@/lib/utils";
import {
  buildBreadcrumbJsonLd,
  buildCollegeJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CollegeCompareButton } from "@/components/colleges/CollegeCompareButton";
import { CollegeViewTracker } from "@/components/colleges/CollegeViewTracker";
import { CollegeGallery } from "@/components/colleges/CollegeGallery";
import { FAQAccordion } from "@/components/colleges/FAQAccordion";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateStaticParams() {
  const colleges = await getPublishedColleges();
  return colleges.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);
  if (!college) return { title: "College Not Found" };
  return buildPageMetadata({
    title: college.seo.title || college.name,
    description: college.seo.description || college.tagline,
    path: `/colleges/${college.slug}`,
    isSample: Boolean(college.isSample),
  });
}

export default async function CollegeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);
  if (!college) notFound();

  const sourcePath = `/colleges/${college.slug}`;
  const counsellingHref = `/counselling?sourcePage=${encodeURIComponent(
    sourcePath
  )}&college=${encodeURIComponent(college.slug)}`;

  const placementsSorted = [...college.placements].sort(
    (a, b) => b.year - a.year
  );
  const showVerified = Boolean(!college.isSample && college.verified);

  const collegeLd = buildCollegeJsonLd(college);
  const faqLd = buildFaqJsonLd(college.faqs, college.isSample);
  const breadcrumbLd = !college.isSample
    ? buildBreadcrumbJsonLd([
        { name: "Colleges", path: "/colleges" },
        { name: college.shortName, path: sourcePath },
      ])
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {collegeLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collegeLd) }}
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
      <CollegeViewTracker collegeId={college.id} />
      <Breadcrumbs
        items={[
          { label: "Colleges", href: "/colleges" },
          { label: college.shortName },
        ]}
      />

      <SampleDataNotice
        visible={Boolean(college.isSample)}
        context="fees, cutoffs, and placement statistics on this college page"
      />

      {/* College Header Card */}
      <header className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[220px] bg-brand-blue-50 lg:col-span-5">
            <Image
              src={college.thumbnailUrl || "/images/campus-placeholder.svg"}
              alt={college.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>

          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" className="capitalize">
                <Building2 className="h-3 w-3" aria-hidden="true" />
                {college.ownership.replace("_", " ")}
              </Badge>
              {college.nirfRank ? (
                <Badge variant="orange">
                  <Award className="h-3 w-3" aria-hidden="true" />
                  NIRF #{college.nirfRank}
                </Badge>
              ) : null}
              {college.isSample ? (
                <Badge variant="sample">Sample Data</Badge>
              ) : showVerified ? (
                <Badge variant="emerald">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Verified
                </Badge>
              ) : null}
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Last updated: {formatDisplayDate(college.lastUpdatedAt)}
              </span>
            </div>

            <h1 className="mt-3 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
              {college.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
              <MapPin
                className="h-4 w-4 text-brand-orange-600"
                aria-hidden="true"
              />
              {college.location.address}, {college.location.city},{" "}
              {college.location.state} • Est. {college.establishedYear}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {college.tagline}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500">Annual Fee Band</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatFeeRange(
                    college.minAnnualFeeINR,
                    college.maxAnnualFeeINR
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Accreditation</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {college.accreditation.join(", ")}
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs text-slate-500">Accepted Exams</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {college.examNames.join(", ") || "Merit / Test"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={counsellingHref}>
                <Button variant="accent" size="md">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Get Free Counselling for This College
                </Button>
              </Link>
              <CollegeCompareButton
                slug={college.slug}
                shortName={college.shortName}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Main Content */}
        <div className="space-y-10 lg:col-span-8">
          {/* Overview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Overview &amp; Highlights
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              {college.overview}
            </p>
            {college.highlights.length > 0 ? (
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {college.highlights.map((hl) => (
                  <li
                    key={hl}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {/* Courses & Fees */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Courses &amp; Approximate Fees
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <th className="p-3">Course</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Annual Fee</th>
                    <th className="p-3">Total Fee</th>
                    <th className="p-3">Eligibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {college.courseOfferings.map((item) => (
                    <tr key={item.courseId}>
                      <td className="p-3 font-semibold text-brand-blue-900">
                        <Link
                          href={`/courses/${item.courseSlug}`}
                          className="hover:underline"
                        >
                          {item.courseName}
                        </Link>
                      </td>
                      <td className="p-3 text-slate-700">{item.duration}</td>
                      <td className="p-3 font-semibold text-slate-900">
                        {formatINR(item.annualFeeINR)}
                      </td>
                      <td className="p-3 text-slate-700">
                        {formatINR(item.totalFeeINR)}
                      </td>
                      <td className="p-3 text-xs text-slate-600">
                        {item.eligibility}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Eligibility & Admission Process */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Eligibility &amp; Admission Process
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
              {college.eligibilitySummary}
            </p>
            <ol className="mt-4 space-y-3">
              {college.admissionProcess.map((step, idx) => (
                <li key={step} className="flex items-start gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-blue-800 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Cutoffs */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Entrance Cutoffs
            </h2>
            {college.cutoffs.length > 0 ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="p-3">Exam</th>
                      <th className="p-3">Year</th>
                      <th className="p-3">Course</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Score / Rank Band</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {college.cutoffs.map((cut, idx) => (
                      <tr key={`${cut.examName}-${idx}`}>
                        <td className="p-3 font-semibold text-slate-900">
                          {cut.examName}
                        </td>
                        <td className="p-3 text-slate-700">{cut.year}</td>
                        <td className="p-3 text-slate-700">
                          {cut.courseName || "General"}
                        </td>
                        <td className="p-3 text-slate-700">{cut.category}</td>
                        <td className="p-3 font-medium text-brand-blue-900">
                          {cut.scoreOrRank}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-2.5 text-sm text-slate-600">
                Cutoff ranks vary by merit round and personal interview score.
                Ask a counsellor for recent admission trends.
              </p>
            )}
          </section>

          {/* Placements by Year */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-slate-900">
              <TrendingUp
                className="h-5 w-5 text-brand-orange-600"
                aria-hidden="true"
              />
              Placements by Year
            </h2>
            <div className="mt-4 space-y-4">
              {placementsSorted.map((stat) => (
                <div
                  key={stat.year}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-brand-blue-950">
                      Placement Cycle {stat.year}
                    </h3>
                    {stat.placementRatePercent ? (
                      <Badge variant="emerald">
                        {stat.placementRatePercent}% Placed
                      </Badge>
                    ) : null}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-500">Average Package</p>
                      <p className="text-base font-bold text-slate-900">
                        ₹{stat.averagePackageLPA} LPA
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Highest Package</p>
                      <p className="text-base font-bold text-slate-900">
                        ₹{stat.highestPackageLPA} LPA
                      </p>
                    </div>
                    {stat.medianPackageLPA ? (
                      <div>
                        <p className="text-xs text-slate-500">Median Package</p>
                        <p className="text-base font-bold text-slate-900">
                          ₹{stat.medianPackageLPA} LPA
                        </p>
                      </div>
                    ) : null}
                  </div>
                  <p className="mt-3 text-xs text-slate-600">
                    <strong>Top Recruiters:</strong>{" "}
                    {stat.topRecruiters.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Gallery */}
          {college.gallery.length > 0 ? (
            <section>
              <h2 className="mb-4 font-heading text-xl font-bold text-slate-900">
                Campus Gallery
              </h2>
              <CollegeGallery
                gallery={college.gallery}
                collegeName={college.name}
              />
            </section>
          ) : null}

          {/* FAQs */}
          {college.faqs.length > 0 ? (
            <section>
              <h2 className="mb-4 font-heading text-xl font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
              <FAQAccordion faqs={college.faqs} />
            </section>
          ) : null}
        </div>

        {/* Sticky Sidebar CTA */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            <div className="rounded-2xl border border-brand-blue-200 bg-brand-blue-950 p-6 text-white shadow-md">
              <h2 className="font-heading text-xl font-bold">
                Want to Know Your Chances at {college.shortName}?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                Share your Class 12 marks and entrance score. Our team will
                compare this campus against 2–3 alternatives in your budget.
              </p>
              <Link href={counsellingHref} className="mt-5 block">
                <Button variant="accent" size="lg" fullWidth>
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Book Free Counselling
                </Button>
              </Link>
              <p className="mt-3 text-center text-xs text-slate-300">
                Last updated: {formatDisplayDate(college.lastUpdatedAt)}
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-14">
        <CTABanner primaryHref={counsellingHref} />
      </div>
    </div>
  );
}
