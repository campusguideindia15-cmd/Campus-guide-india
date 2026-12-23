import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CounsellingFormClient } from "@/components/forms/CounsellingFormClient";
import type { StepFormValues } from "@/components/forms/StepForm";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Class 12 Admission Counselling",
  description:
    "Submit your Class 12 marks, stream, budget, and preferred cities to get a personalized college shortlist from Campus Guide.india.",
  path: "/counselling",
});

interface CounsellingPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CounsellingPage({
  searchParams,
}: CounsellingPageProps) {
  const sp = await searchParams;
  const sourcePage =
    typeof sp.sourcePage === "string" && sp.sourcePage.startsWith("/")
      ? sp.sourcePage
      : "/counselling";
  const course = typeof sp.course === "string" ? sp.course : "";
  const college = typeof sp.college === "string" ? sp.college : "";

  const initialValues: StepFormValues = {};
  if (course) {
    initialValues.interestedCourse = course;
  } else if (college) {
    initialValues.interestedCourse = `Inquiry: ${college}`;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Free Counselling" }]} />

      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue-50 px-3.5 py-1 text-xs font-semibold text-brand-blue-800">
          <ShieldCheck className="h-4 w-4 text-brand-orange-600" aria-hidden="true" />
          100% Free &amp; Unbiased Guidance
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Book Your Free 1-on-1 Counselling Call
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-600 sm:text-base">
          Tell us about your Class 12 stream, scores, and budget. Our senior
          counsellors will prepare a realistic shortlist across Government and
          Private universities.
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Fee &amp; Scholarship Breakdown
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Cutoff &amp; Backup Planning
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Callback in Your Preferred Slot
          </span>
        </div>
      </div>

      <CounsellingFormClient
        initialValues={initialValues}
        sourcePage={sourcePage}
      />
    </div>
  );
}
