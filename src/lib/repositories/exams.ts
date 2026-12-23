import { unstable_cache } from "next/cache";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { seedExams } from "@/data/seed/exams";
import type { Exam } from "@/types";
import { serializeFirestoreData, shouldUseSeedFallback } from "./helpers";

async function fetchPublishedExamsUncached(): Promise<Exam[]> {
  if (hasFirebaseAdminConfig()) {
    try {
      const db = getAdminDb();
      const snapshot = await db
        .collection("exams")
        .where("status", "==", "published")
        .get();
      return snapshot.docs
  .map((doc) =>
    serializeFirestoreData<Exam>({
      id: doc.id,
      ...doc.data(),
    })
  )
  .filter(
    (exam) =>
      process.env.NODE_ENV !== "production" ||
      exam.isSample !== true
  );
    } catch (error) {
      console.error("Error fetching exams from Firestore:", error);
      if (!shouldUseSeedFallback()) return [];
    }
  }

  return shouldUseSeedFallback()
    ? seedExams.filter((e) => e.status === "published")
    : [];
}

export const getPublishedExams = unstable_cache(
  fetchPublishedExamsUncached,
  ["published-exams-v1"],
  { revalidate: 300, tags: ["exams"] }
);
