import type { Metadata } from "next";
import { CheckCircle2, Compass, ShieldCheck, Users } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CTABanner } from "@/components/sections/CTABanner";

export const metadata: Metadata = buildPageMetadata({
  title: "About Campus Guide.india",
  description:
    "Learn how Campus Guide.india helps Class 12 students and parents make informed, transparent college and course choices across India.",
  path: "/about",
});

const pillars = [
  {
    icon: Compass,
    title: "Structured Shortlisting",
    text: "We organize fees, entrance cutoffs, eligibility, and placement history side by side so families never compare apples to oranges.",
  },
  {
    icon: Users,
    title: "1-on-1 Human Counselling",
    text: "Every student brings a unique mix of Class 12 percentage, entrance scores, preferred cities, and budget. Our counsellors build realistic 3-tier options.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent & Student-First",
    text: "We never invent fees, cutoffs, or exam dates, and we separate verified institutional data from illustrative estimates.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "About Us" }]} />

      <header className="rounded-3xl bg-gradient-to-br from-brand-blue-950 to-brand-blue-800 p-6 text-white sm:p-10">
        <h1 className="font-heading text-3xl font-bold sm:text-4xl">
          About Campus Guide.india
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200">
          Choosing the right undergraduate degree after Class 12 shapes the next
          decade of a student&apos;s career. Campus Guide.india helps students and
          parents across India cut through confusing brochures and scattered
          counselling portals with clear data and personalized guidance.
        </p>
      </header>

      <section className="mt-10 grid gap-6 md:grid-cols-3">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue-800">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-slate-900">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.text}
              </p>
            </div>
          );
        })}
      </section>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          How Our Free Counselling Works
        </h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-700 sm:text-base">
          <li className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              <strong>Step 1 — Share Your Profile:</strong> Complete our 2-minute
              form with your Class 12 stream, board %, entrance attempts, and
              budget.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              <strong>Step 2 — 1-on-1 Shortlist Review:</strong> A counsellor
              calls at your preferred slot with Government &amp; Private campus
              matches.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              <strong>Step 3 — Application &amp; Seat Support:</strong> Track
              exam deadlines, fee circulars, and scholarship paperwork smoothly.
            </span>
          </li>
        </ul>
      </section>

      <div className="mt-12">
        <CTABanner primaryHref="/counselling?sourcePage=/about" />
      </div>
    </div>
  );
}
