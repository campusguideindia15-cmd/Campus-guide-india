import type { Metadata } from "next";
import { getPublishedDomains } from "@/lib/repositories/domains";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { DomainCard } from "@/components/cards/DomainCard";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const domains = await getPublishedDomains();
  return buildPageMetadata({
    title: "Career Domains After Class 12",
    description:
      "Browse Engineering, Medical, Management, Law, Design, Commerce, IT, Humanities, and Pharmacy pathways after Class 12 in India.",
    path: "/domains",
    isSample: domains.some((d) => d.isSample),
  });
}

export default async function DomainsPage() {
  const domains = await getPublishedDomains();
  const hasSample = domains.some((d) => d.isSample);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Domains" }]} />

      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Explore Career Domains After Class 12
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Pick a career domain matching your Class 12 stream (PCM, PCB, Commerce,
          or Arts) to see courses, entrance exams, and colleges.
        </p>
      </div>

      <div className="mt-6">
        <SampleDataNotice visible={hasSample} context="domain listings" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => (
          <DomainCard key={domain.id} domain={domain} />
        ))}
      </div>

      <div className="mt-14">
        <CTABanner
          title="Not sure which domain suits your Class 12 marks?"
          subtitle="Talk to an academic counsellor to map your stream, strengths, and budget to high-growth undergraduate degrees."
        />
      </div>
    </div>
  );
}
