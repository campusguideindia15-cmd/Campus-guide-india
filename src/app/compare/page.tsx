import type { Metadata } from "next";
import { getPublishedColleges } from "@/lib/repositories/colleges";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CompareClient } from "@/components/colleges/CompareClient";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const colleges = await getPublishedColleges();
  return buildPageMetadata({
    title: "Compare Up to 3 Colleges Side by Side",
    description:
      "Compare Indian colleges across annual fees, NIRF rank, ownership, accepted entrance exams, and year-wise placements. Shareable comparison link.",
    path: "/compare",
    isSample: colleges.some((c) => c.isSample),
  });
}

interface ComparePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const sp = await searchParams;
  const rawC = typeof sp.c === "string" ? sp.c : "";
  const urlSlugs = rawC
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const allColleges = await getPublishedColleges();
  const hasSample = allColleges.some((c) => c.isSample);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Compare Colleges" }]} />

      <div className="mb-6 max-w-3xl">
        <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Compare Colleges Side by Side
        </h1>
        <p className="mt-2.5 text-base text-slate-600">
          Pick up to 3 campuses to evaluate fees, ownership, entrance exams, and
          placements side by side. Share the comparison URL directly with
          parents or counsellors.
        </p>
      </div>

      <SampleDataNotice visible={hasSample} context="comparison entries" />

      <CompareClient allColleges={allColleges} initialUrlSlugs={urlSlugs} />

      <div className="mt-14">
        <CTABanner
          title="Need help deciding between your shortlisted colleges?"
          primaryHref="/counselling?sourcePage=/compare"
        />
      </div>
    </div>
  );
}
