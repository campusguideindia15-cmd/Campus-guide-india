import { unstable_cache } from "next/cache";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { seedColleges } from "@/data/seed/colleges";
import type { College } from "@/types";
import { serializeFirestoreData, shouldUseSeedFallback } from "./helpers";

export type CollegeSortOption =
  | "featured"
  | "fee_asc"
  | "fee_desc"
  | "rank_asc"
  | "placement_desc";

export interface CollegeFilterParams {
  query?: string;
  domain?: string;
  course?: string;
  state?: string;
  ownership?: string;
  feeMax?: number | null;
  exam?: string;
  sort?: CollegeSortOption;
}

async function fetchPublishedCollegesUncached(): Promise<College[]> {
  if (hasFirebaseAdminConfig()) {
    try {
      const db = getAdminDb();
      const snapshot = await db
        .collection("colleges")
        .where("status", "==", "published")
        .get();
      return snapshot.docs
  .map((doc) =>
    serializeFirestoreData<College>({
      id: doc.id,
      ...doc.data(),
    })
  )
  .filter(
    (college) =>
      process.env.NODE_ENV !== "production" ||
      college.isSample !== true
  );
    } catch (error) {
      console.error("Error fetching published colleges from Firestore:", error);
      if (!shouldUseSeedFallback()) return [];
    }
  }

  return shouldUseSeedFallback()
    ? seedColleges.filter((c) => c.status === "published")
    : [];
}

/**
 * Fetches all published colleges once per ISR revalidation window (300s).
 * Filtering & sorting happen in code to avoid composite/multi array-contains Firestore queries.
 */
export const getPublishedColleges = unstable_cache(
  fetchPublishedCollegesUncached,
  ["published-colleges-v1"],
  { revalidate: 300, tags: ["colleges"] }
);

export async function getFeaturedColleges(limit = 6): Promise<College[]> {
  const all = await getPublishedColleges();
  return all
    .filter((c) => c.featured)
    .sort((a, b) => (a.nirfRank ?? 999) - (b.nirfRank ?? 999))
    .slice(0, limit);
}

export async function getCollegeBySlug(slug: string): Promise<College | null> {
  const all = await getPublishedColleges();
  return all.find((c) => c.slug === slug) ?? null;
}

export function getLatestAveragePlacement(college: College): number {
  if (!college.placements || college.placements.length === 0) return 0;
  const sorted = [...college.placements].sort((a, b) => b.year - a.year);
  return sorted[0]?.averagePackageLPA ?? 0;
}

/**
 * Filters and sorts published colleges purely in TypeScript code.
 * Supports domain slug or domain ID, course slug or course ID, exam slug or exam ID.
 */
export function filterAndSortColleges(
  colleges: College[],
  params: CollegeFilterParams,
  lookups?: {
    domainSlugToId?: Map<string, string>;
    courseSlugToId?: Map<string, string>;
    examSlugToId?: Map<string, string>;
  }
): College[] {
  const q = params.query?.trim().toLowerCase() || "";
  const domainTarget = params.domain
    ? lookups?.domainSlugToId?.get(params.domain) ?? params.domain
    : "";
  const courseTarget = params.course
    ? lookups?.courseSlugToId?.get(params.course) ?? params.course
    : "";
  const examTarget = params.exam
    ? lookups?.examSlugToId?.get(params.exam) ?? params.exam
    : "";

  const filtered = colleges.filter((college) => {
    if (q) {
      const haystack = [
        college.name,
        college.shortName,
        college.tagline,
        college.location.city,
        college.location.state,
        ...college.examNames,
        ...college.courseOfferings.map((o) => o.courseName),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (domainTarget && !college.domainIds.includes(domainTarget)) {
      return false;
    }

    if (
      courseTarget &&
      !college.courseIds.includes(courseTarget) &&
      !college.courseOfferings.some(
        (o) => o.courseSlug === params.course || o.courseId === courseTarget
      )
    ) {
      return false;
    }

    if (
      params.state &&
      college.location.state.toLowerCase() !== params.state.toLowerCase()
    ) {
      return false;
    }

    if (params.ownership && college.ownership !== params.ownership) {
      return false;
    }

    if (
      typeof params.feeMax === "number" &&
      params.feeMax > 0 &&
      college.minAnnualFeeINR > params.feeMax
    ) {
      return false;
    }

    if (examTarget && !college.examIds.includes(examTarget)) {
      return false;
    }

    return true;
  });

  const sortBy = params.sort ?? "featured";
  return [...filtered].sort((a, b) => {
    if (sortBy === "fee_asc") {
      return a.minAnnualFeeINR - b.minAnnualFeeINR;
    }
    if (sortBy === "fee_desc") {
      return b.minAnnualFeeINR - a.minAnnualFeeINR;
    }
    if (sortBy === "rank_asc") {
      return (a.nirfRank ?? 9999) - (b.nirfRank ?? 9999);
    }
    if (sortBy === "placement_desc") {
      return getLatestAveragePlacement(b) - getLatestAveragePlacement(a);
    }
    // Default "featured"
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return (a.nirfRank ?? 9999) - (b.nirfRank ?? 9999);
  });
}
