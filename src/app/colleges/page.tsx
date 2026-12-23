import type { Metadata } from "next";
import {
  filterAndSortColleges,
  getPublishedColleges,
  type CollegeSortOption,
} from "@/lib/repositories/colleges";
import { getPublishedDomains } from "@/lib/repositories/domains";
import { getPublishedCourses } from "@/lib/repositories/courses";
import { getPublishedExams } from "@/lib/repositories/exams";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CollegesDirectoryClient } from "@/components/colleges/CollegesDirectoryClient";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const colleges = await getPublishedColleges();
  return buildPageMetadata({
    title: "Colleges Directory — Filter by Domain, Fees, State & Exams",
    description:
      "Explore and filter Indian colleges after Class 12 by domain, course, state, ownership (Govt/Private), annual fees, and entrance exam.",
    path: "/colleges",
    isSample: colleges.some((c) => c.isSample),
  });
}

const PAGE_SIZE = 6;

interface CollegesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  sp: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = sp[key];
  return typeof val === "string" ? val : "";
}

export default async function CollegesPage({ searchParams }: CollegesPageProps) {
  const sp = await searchParams;
  const query = getParam(sp, "q");
  const domain = getParam(sp, "domain");
  const course = getParam(sp, "course");
  const state = getParam(sp, "state");
  const ownership = getParam(sp, "ownership");
  const feeMaxStr = getParam(sp, "feeMax");
  const exam = getParam(sp, "exam");
  const sort = (getParam(sp, "sort") || "featured") as CollegeSortOption;
  const requestedPage = Math.max(1, Number(getParam(sp, "page")) || 1);

  const [allColleges, domains, courses, exams] = await Promise.all([
    getPublishedColleges(),
    getPublishedDomains(),
    getPublishedCourses(),
    getPublishedExams(),
  ]);

  const domainSlugToId = new Map(domains.map((d) => [d.slug, d.id]));
  const courseSlugToId = new Map(courses.map((c) => [c.slug, c.id]));
  const examSlugToId = new Map(exams.map((e) => [e.slug, e.id]));

  const feeMaxNum = feeMaxStr ? Number(feeMaxStr) : null;

  // All filtering & sorting performed in code on ISR-cached published records
  const filtered = filterAndSortColleges(
    allColleges,
    {
      query,
      domain,
      course,
      state,
      ownership,
      feeMax: feeMaxNum,
      exam,
      sort,
    },
    { domainSlugToId, courseSlugToId, examSlugToId }
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pagedColleges = filtered.slice(start, start + PAGE_SIZE);

  const uniqueStates = Array.from(
    new Set(allColleges.map((c) => c.location.state))
  ).sort();

  const hasSample = allColleges.some((c) => c.isSample);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Colleges" }]} />

      <div className="mb-6 max-w-3xl">
        <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Colleges Directory
        </h1>
        <p className="mt-2.5 text-base text-slate-600">
          Filter published campuses by domain, course, state, fee range,
          ownership, and entrance exams. Select up to 3 to compare side by
          side.
        </p>
      </div>

      <SampleDataNotice visible={hasSample} context="college listings" />

      <CollegesDirectoryClient
        colleges={pagedColleges}
        totalCount={filtered.length}
        currentPage={currentPage}
        totalPages={totalPages}
        initialFilters={{
          query,
          domain,
          course,
          state,
          ownership,
          feeMax: feeMaxStr,
          exam,
        }}
        initialSort={sort}
        domains={domains.map((d) => ({ label: d.name, value: d.slug }))}
        courses={courses.map((c) => ({ label: c.shortName, value: c.slug }))}
        states={uniqueStates.map((s) => ({ label: s, value: s }))}
        exams={exams.map((e) => ({ label: e.name, value: e.slug }))}
      />

      <div className="mt-14">
        <CTABanner
          primaryHref="/counselling?sourcePage=/colleges"
          secondaryLabel="Compare Colleges"
          secondaryHref="/compare"
        />
      </div>
    </div>
  );
}
