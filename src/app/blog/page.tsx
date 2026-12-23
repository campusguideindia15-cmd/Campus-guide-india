import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedBlogPosts } from "@/lib/repositories/blog";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BlogCard } from "@/components/cards/BlogCard";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPublishedBlogPosts();
  return buildPageMetadata({
    title: "Admission Guides & Career Blog After Class 12",
    description:
      "Practical playbooks for Class 12 students and parents on college shortlisting, ROI, CUET UG, JEE Main, NEET, and CLAT cutoffs.",
    path: "/blog",
    isSample: posts.some((p) => p.isSample),
  });
}

interface BlogPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";

  const posts = await getPublishedBlogPosts();
  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const filtered = category
    ? posts.filter((p) => p.category === category)
    : posts;
  const hasSample = posts.some((p) => p.isSample);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Blog" }]} />

      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">
          Admission Guidance &amp; Career Blog
        </h1>
        <p className="mt-2.5 text-base text-slate-600">
          Clear, hype-free checklists for Class 12 students and families
          navigating Indian university admissions.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/blog"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
            !category
              ? "border-brand-blue-800 bg-brand-blue-800 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          All Guides
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/blog?category=${encodeURIComponent(cat)}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              category === cat
                ? "border-brand-blue-800 bg-brand-blue-800 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        <SampleDataNotice visible={hasSample} context="blog articles" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>

      <div className="mt-14">
        <CTABanner primaryHref="/counselling?sourcePage=/blog" />
      </div>
    </div>
  );
}
