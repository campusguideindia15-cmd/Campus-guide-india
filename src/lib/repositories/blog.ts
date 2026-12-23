import { unstable_cache } from "next/cache";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { seedBlogPosts } from "@/data/seed/blogPosts";
import type { BlogPost } from "@/types";
import { serializeFirestoreData, shouldUseSeedFallback } from "./helpers";

async function fetchPublishedBlogPostsUncached(): Promise<BlogPost[]> {
  if (hasFirebaseAdminConfig()) {
    try {
      const db = getAdminDb();
      const snapshot = await db
        .collection("blogPosts")
        .where("status", "==", "published")
        .get();
      return snapshot.docs
  .map((doc) =>
    serializeFirestoreData<BlogPost>({ id: doc.id, ...doc.data() })
  )
  .filter(
    (post) =>
      process.env.NODE_ENV !== "production" ||
      post.isSample !== true
  )
  .sort((a, b) =>
    (b.publishedAt ?? b.createdAt).localeCompare(
      a.publishedAt ?? a.createdAt
    )
  );
    } catch (error) {
      console.error("Error fetching blog posts from Firestore:", error);
      if (!shouldUseSeedFallback()) return [];
    }
  }

  return shouldUseSeedFallback()
    ? [...seedBlogPosts]
        .filter((p) => p.status === "published")
        .sort((a, b) =>
          (b.publishedAt ?? b.createdAt).localeCompare(
            a.publishedAt ?? a.createdAt
          )
        )
    : [];
}

export const getPublishedBlogPosts = unstable_cache(
  fetchPublishedBlogPostsUncached,
  ["published-blog-posts-v1"],
  { revalidate: 300, tags: ["blogPosts"] }
);

export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  const all = await getPublishedBlogPosts();
  return all.find((p) => p.slug === slug) ?? null;
}
