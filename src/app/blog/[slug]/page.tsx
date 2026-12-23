import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import {
  getBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/lib/repositories/blog";
import { formatDisplayDate } from "@/lib/utils";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { SampleDataNotice } from "@/components/ui/SampleDataNotice";
import { CTABanner } from "@/components/sections/CTABanner";

export const revalidate = 300;

export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return buildPageMetadata({
    title: post.seo.title || post.title,
    description: post.seo.description || post.excerpt,
    path: `/blog/${post.slug}`,
    isSample: Boolean(post.isSample),
    type: "article",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const paragraphs = post.content
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const articleLd = buildArticleJsonLd(post);
  const breadcrumbLd = !post.isSample
    ? buildBreadcrumbJsonLd([
        { name: "Blog", path: "/blog" },
        { name: post.title, path: `/blog/${post.slug}` },
      ])
    : null;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {articleLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
        />
      ) : null}
      {breadcrumbLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      ) : null}
      <Breadcrumbs
        items={[{ label: "Blog", href: "/blog" }, { label: post.title }]}
      />

      <SampleDataNotice
        visible={Boolean(post.isSample)}
        context="editorial sample article"
      />

      <header>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="blue">{post.category}</Badge>
          {post.isSample ? <Badge variant="sample">Sample Data</Badge> : null}
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readTimeMinutes} min read
          </span>
        </div>

        <h1 className="mt-3 font-heading text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          By <strong>{post.authorName}</strong> • Published{" "}
          {formatDisplayDate(post.publishedAt ?? post.updatedAt)}
        </p>

        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-slate-200 bg-brand-blue-50">
          <Image
            src={post.coverImageUrl || "/images/campus-placeholder.svg"}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      </header>

      <div className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 text-base leading-relaxed text-slate-700 sm:p-8">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {para}
          </p>
        ))}

        {post.tags.length > 0 ? (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="neutral">
                #{tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all guides
        </Link>
      </div>

      <div className="mt-12">
        <CTABanner
          primaryHref={`/counselling?sourcePage=${encodeURIComponent(`/blog/${post.slug}`)}`}
        />
      </div>
    </article>
  );
}
