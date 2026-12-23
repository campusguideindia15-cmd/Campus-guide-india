import { unstable_cache } from "next/cache";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { seedCourses } from "@/data/seed/courses";
import type { Course } from "@/types";
import { serializeFirestoreData, shouldUseSeedFallback } from "./helpers";

async function fetchPublishedCoursesUncached(): Promise<Course[]> {
  if (hasFirebaseAdminConfig()) {
    try {
      const db = getAdminDb();
      const snapshot = await db
        .collection("courses")
        .where("status", "==", "published")
        .get();
      return snapshot.docs
  .map((doc) =>
    serializeFirestoreData<Course>({
      id: doc.id,
      ...doc.data(),
    })
  )
  .filter(
    (course) =>
      process.env.NODE_ENV !== "production" ||
      course.isSample !== true
  );
    } catch (error) {
      console.error("Error fetching courses from Firestore:", error);
      if (!shouldUseSeedFallback()) return [];
    }
  }

  return shouldUseSeedFallback()
    ? seedCourses.filter((c) => c.status === "published")
    : [];
}

export const getPublishedCourses = unstable_cache(
  fetchPublishedCoursesUncached,
  ["published-courses-v1"],
  { revalidate: 300, tags: ["courses"] }
);

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  const all = await getPublishedCourses();
  return all.find((c) => c.slug === slug) ?? null;
}
