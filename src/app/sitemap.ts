import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getVerifiedPublishedDatabase } from "@/lib/ai/grounding";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import type { BlogPost } from "@/types";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/domains`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/colleges`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/compare`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/exams`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/recommender`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/counselling`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Include ONLY published, non-sample records in sitemap.xml
  const verified = await getVerifiedPublishedDatabase();

  const collegeRoutes: MetadataRoute.Sitemap = verified.colleges.map((c) => ({
    url: `${baseUrl}/colleges/${c.slug}`,
    lastModified: new Date(c.lastUpdatedAt || c.createdAt),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const courseRoutes: MetadataRoute.Sitemap = verified.courses.map((c) => ({
    url: `${baseUrl}/courses/${c.slug}`,
    lastModified: new Date(c.updatedAt || c.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const domainRoutes: MetadataRoute.Sitemap = verified.domains.map((d) => ({
    url: `${baseUrl}/domains/${d.slug}`,
    lastModified: new Date(d.updatedAt || d.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  let blogRoutes: MetadataRoute.Sitemap = [];
  if (hasFirebaseAdminConfig()) {
    try {
      const blogSnap = await getAdminDb()
        .collection("blogPosts")
        .where("status", "==", "published")
        .get();
      blogRoutes = blogSnap.docs
        .map((d) => serializeFirestoreData<BlogPost>({ id: d.id, ...d.data() }))
        .filter((p) => p.isSample !== true)
        .map((p) => ({
          url: `${baseUrl}/blog/${p.slug}`,
          lastModified: new Date(p.updatedAt || p.createdAt),
          changeFrequency: "monthly" as const,
          priority: 0.7,
        }));
    } catch {
      blogRoutes = [];
    }
  }

  return [
    ...staticRoutes,
    ...domainRoutes,
    ...collegeRoutes,
    ...courseRoutes,
    ...blogRoutes,
  ];
}
