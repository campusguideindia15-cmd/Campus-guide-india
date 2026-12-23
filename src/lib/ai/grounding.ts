import { unstable_cache } from "next/cache";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { serializeFirestoreData } from "@/lib/repositories/helpers";
import type { College, Course, Domain, Exam } from "@/types";

export interface VerifiedDatabaseSnapshot {
  colleges: College[];
  courses: Course[];
  domains: Domain[];
  exams: Exam[];
}

async function fetchVerifiedPublishedUncached(): Promise<VerifiedDatabaseSnapshot> {
  if (!hasFirebaseAdminConfig()) {
    return { colleges: [], courses: [], domains: [], exams: [] };
  }

  try {
    const db = getAdminDb();
    const [colSnap, crsSnap, domSnap, exSnap] = await Promise.all([
      db.collection("colleges").where("status", "==", "published").get(),
      db.collection("courses").where("status", "==", "published").get(),
      db.collection("domains").where("status", "==", "published").get(),
      db.collection("exams").where("status", "==", "published").get(),
    ]);

    const colleges = colSnap.docs
      .map((d) => serializeFirestoreData<College>({ id: d.id, ...d.data() }))
      .filter((c) => c.isSample !== true);

    const courses = crsSnap.docs
      .map((d) => serializeFirestoreData<Course>({ id: d.id, ...d.data() }))
      .filter((c) => c.isSample !== true);

    const domains = domSnap.docs
      .map((d) => serializeFirestoreData<Domain>({ id: d.id, ...d.data() }))
      .filter((d) => d.isSample !== true);

    const exams = exSnap.docs
      .map((d) => serializeFirestoreData<Exam>({ id: d.id, ...d.data() }))
      .filter((e) => e.isSample !== true);

    return { colleges, courses, domains, exams };
  } catch (err) {
    console.error("Failed to load verified database for AI grounding", {
      error: err instanceof Error ? err.message : "unknown",
    });
    return { colleges: [], courses: [], domains: [], exams: [] };
  }
}

/**
 * Fetches ONLY published, non-sample records from Firestore (cached 60s, invalidated on admin save).
 * Sample seed data (`isSample: true`) is strictly excluded from AI grounding.
 */
export const getVerifiedPublishedDatabase = unstable_cache(
  fetchVerifiedPublishedUncached,
  ["verified-db-snapshot-v1"],
  { revalidate: 60, tags: ["colleges", "courses", "domains", "exams"] }
);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

/** Retrieves the top matching verified records for a student's question. */
export function retrieveRelevantContext(
  question: string,
  dbData: VerifiedDatabaseSnapshot
) {
  const tokens = tokenize(question);

  const scoreText = (text: string): number => {
    const lower = text.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (lower.includes(token)) score += 1;
    }
    return score;
  };

  const colleges = dbData.colleges
    .map((c) => ({
      college: c,
      score: scoreText(
        [
          c.name,
          c.shortName,
          c.location.city,
          c.location.state,
          c.ownership,
          c.examNames.join(" "),
          c.courseOfferings.map((o) => o.courseName).join(" "),
          c.tagline,
        ].join(" ")
      ),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ college: c }) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      city: c.location.city,
      state: c.location.state,
      ownership: c.ownership,
      nirfRank: c.nirfRank,
      minAnnualFeeINR: c.minAnnualFeeINR,
      maxAnnualFeeINR: c.maxAnnualFeeINR,
      examNames: c.examNames,
      eligibilitySummary: c.eligibilitySummary,
      courseOfferings: c.courseOfferings.map((o) => ({
        courseName: o.courseName,
        annualFeeINR: o.annualFeeINR,
        duration: o.duration,
        eligibility: o.eligibility,
      })),
      cutoffs: c.cutoffs,
      placements: c.placements,
    }));

  const courses = dbData.courses
    .map((c) => ({
      course: c,
      score: scoreText(
        [c.name, c.shortName, c.domainSlug, c.eligibility, c.overview].join(" ")
      ),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ course: c }) => ({
      slug: c.slug,
      name: c.name,
      duration: c.duration,
      eligibility: c.eligibility,
      salaryRange: c.salaryRange,
      careers: c.careers,
    }));

  const exams = dbData.exams
    .map((e) => ({
      exam: e,
      score: scoreText(
        [e.name, e.fullName, e.conductingBody, e.description].join(" ")
      ),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ exam: e }) => ({
      slug: e.slug,
      name: e.name,
      fullName: e.fullName,
      level: e.level,
      mode: e.mode,
      eligibility: e.eligibility,
      importantDates: e.importantDates,
      officialWebsite: e.officialWebsite,
    }));

  return { colleges, courses, exams };
}
