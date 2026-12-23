import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import {
  getFeaturedColleges,
  getPublishedColleges,
} from "@/lib/repositories/colleges";
import { getPublishedDomains } from "@/lib/repositories/domains";
import { getPublishedBlogPosts } from "@/lib/repositories/blog";
import { buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { DomainCard } from "@/components/cards/DomainCard";
import { BlogCard } from "@/components/cards/BlogCard";
import { FeaturedCollegesGrid } from "@/components/colleges/FeaturedCollegesGrid";
import { HeroSearch } from "@/components/sections/HeroSearch";
import { Testimonials } from "@/components/sections/Testimonials";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const [domains, colleges] = await Promise.all([
    getPublishedDomains(),
    getFeaturedColleges(3),
  ]);
  const hasSample =
    domains.some((d) => d.isSample) || colleges.some((c) => c.isSample);
  return buildPageMetadata({
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    path: "/",
    isSample: hasSample,
  });
}

export default async function HomePage() {
  const [domains, featuredColleges, allColleges, blogPosts] = await Promise.all([
    getPublishedDomains(),
    getFeaturedColleges(6),
    getPublishedColleges(),
    getPublishedBlogPosts(),
  ]);

  const popularDomains = domains.filter((d) => d.featured).slice(0, 6);
  const hasSample =
    domains.some((d) => d.isSample) ||
    featuredColleges.some((c) => c.isSample);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-blue-950 via-brand-blue-900 to-brand-blue-800 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge
              variant="orange"
              className="border-orange-400/30 bg-brand-orange-600/20 text-orange-100"
            >
              For Class 12 Students &amp; Parents Across India
            </Badge>
            <h1 className="mt-4 font-heading text-3xl font-bold leading-tight sm:text-5xl">
              Find the Right College &amp; Course After Class 12 — With Zero
              Guesswork
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              Compare Indian colleges by domain, annual fees, entrance cutoffs,
              and year-wise placements, then book free 1-on-1 counselling for a
              realistic admission shortlist.
            </p>

            <HeroSearch domains={domains} />

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-200 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-brand-orange-500"
                  aria-hidden="true"
                />
                {domains.length} Career Domains
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-brand-orange-500"
                  aria-hidden="true"
                />
                {allColleges.length} Listed Campuses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-brand-orange-500"
                  aria-hidden="true"
                />
                Side-by-Side Comparison
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-brand-orange-500"
                  aria-hidden="true"
                />
                100% Free Counselling
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SampleDataNotice
          visible={hasSample}
          context="featured colleges, domains, and articles"
        />

        {/* Popular Domains */}
        <section>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-orange-700">
                Explore by Stream &amp; Career
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Popular Domains After Class 12
              </h2>
            </div>
            <Link
              href="/domains"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:text-brand-orange-700"
            >
              View all {domains.length} domains
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {popularDomains.map((domain) => (
              <DomainCard key={domain.id} domain={domain} />
            ))}
          </div>
        </section>
      </div>

      {/* Featured Colleges */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-orange-700">
              Shortlist &amp; Compare
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
              Featured Colleges
            </h2>
          </div>
          <Link
            href="/colleges"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:text-brand-orange-700"
          >
            Browse all colleges
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7">
          <FeaturedCollegesGrid colleges={featuredColleges} />
        </div>
      </section>

      {/* AI Recommender Teaser */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-brand-blue-200 bg-gradient-to-r from-brand-blue-50 via-white to-brand-orange-50 p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Badge variant="blue">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Smart Shortlisting + Human Counsellors
              </Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Match Your Class 12 Marks, Stream &amp; Budget to Realistic
                Colleges
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Filter campuses by annual fee cap, ownership type, state, and
                accepted entrance exams — or share your board percentage and
                exam score with our counsellors for a tailored 3-tier shortlist.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/counselling?sourcePage=/">
                  <Button variant="accent">
                    <PhoneCall className="h-4 w-4" aria-hidden="true" />
                    Get My Custom Shortlist
                  </Button>
                </Link>
                <Link href="/compare">
                  <Button variant="outline">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Compare Up to 3 Colleges
                  </Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Sample Match Criteria
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span>12th Stream</span>
                  <span className="font-semibold text-brand-blue-900">
                    PCM / PCB / Commerce / Arts
                  </span>
                </li>
                <li className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span>Annual Budget</span>
                  <span className="font-semibold text-brand-blue-900">
                    &lt; ₹1.5L to ₹5L+
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>AI Recommender</span>
                  <Link href="/recommender">
                    <Badge variant="orange">Try Shortlist Finder →</Badge>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Latest Guides */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-orange-700">
              Admission Playbooks
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
              Latest Guidance Articles
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:text-brand-orange-700"
          >
            Read all articles
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {blogPosts.slice(0, 4).map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CTABanner />
      </div>
    </div>
  );
}
