import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import type { BlogPost, College, Course, FAQItem } from "@/types";

interface MetadataOptions {
  title: string;
  description: string;
  path: string;
  isSample?: boolean;
  type?: "website" | "article";
}

export function buildPageMetadata({
  title,
  description,
  path,
  isSample = false,
  type = "website",
}: MetadataOptions): Metadata {
  const canonicalUrl = `${siteConfig.url}${path === "/" ? "" : path}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: "en_IN",
      type,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(isSample
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.url,
      },
      ...items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 2,
        name: item.name,
        item: `${siteConfig.url}${item.path}`,
      })),
    ],
  };
}

export function buildCollegeJsonLd(college: College) {
  if (college.isSample) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: college.name,
    url: `${siteConfig.url}/colleges/${college.slug}`,
    description: college.tagline || college.overview,
    foundingDate: String(college.establishedYear),
    address: {
      "@type": "PostalAddress",
      streetAddress: college.location.address,
      addressLocality: college.location.city,
      addressRegion: college.location.state,
      postalCode: college.location.pincode || undefined,
      addressCountry: "IN",
    },
  };
}

export function buildCourseJsonLd(course: Course) {
  if (course.isSample) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.overview,
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      sameAs: siteConfig.url,
    },
    timeRequired: course.duration,
  };
}

export function buildArticleJsonLd(post: BlogPost) {
  if (post.isSample) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    author: {
      "@type": "Person",
      name: post.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
  };
}

export function buildFaqJsonLd(faqs: FAQItem[], isSample?: boolean) {
  if (isSample || !faqs || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
