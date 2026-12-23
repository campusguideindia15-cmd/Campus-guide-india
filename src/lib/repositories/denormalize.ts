import type { College, Exam } from "@/types";

/**
 * Recomputes all denormalized college fields from authoritative arrays
 * (`courseOfferings` and `examIds`) so filters, fee sorting, and exam pills
 * stay strictly consistent on every college save.
 */
export function recomputeCollegeDenormalizedFields(
  college: College,
  examsById?: Map<string, Exam>
): College {
  const offerings = college.courseOfferings ?? [];
  const derivedCourseIds = Array.from(
    new Set(offerings.map((o) => o.courseId).filter(Boolean))
  );

  const fees = offerings
    .map((o) => o.annualFeeINR)
    .filter((fee) => Number.isFinite(fee) && fee > 0);

  const minAnnualFeeINR =
    fees.length > 0 ? Math.min(...fees) : college.minAnnualFeeINR || 0;
  const maxAnnualFeeINR =
    fees.length > 0 ? Math.max(...fees) : college.maxAnnualFeeINR || 0;

  let examNames = college.examNames ?? [];
  if (examsById && college.examIds.length > 0) {
    const resolved = college.examIds
      .map((id) => examsById.get(id)?.name)
      .filter((name): name is string => Boolean(name));
    if (resolved.length > 0) {
      examNames = Array.from(new Set(resolved));
    }
  }

  return {
    ...college,
    courseIds: derivedCourseIds.length > 0 ? derivedCourseIds : college.courseIds,
    minAnnualFeeINR,
    maxAnnualFeeINR,
    examNames,
  };
}
