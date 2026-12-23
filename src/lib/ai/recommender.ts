import type { College, Domain } from "@/types";
import { formatINR } from "@/lib/utils";
import { getLatestAveragePlacement } from "@/lib/repositories/colleges";

export interface RecommenderInput {
  stream: "PCM" | "PCB" | "PCMB" | "Commerce" | "Arts";
  percentage12th: number;
  domainSlug?: string;
  budgetMaxINR?: number | null;
  preferredState?: string;
  examName?: string;
}

export interface ShortlistedMatch {
  college: College;
  score: number;
  deterministicReason: string;
}

const STREAM_DOMAIN_COMPATIBILITY: Record<string, string[]> = {
  PCM: [
    "engineering",
    "design",
    "management",
    "law",
    "commerce",
    "computer-applications",
    "arts-humanities",
    "pharmacy",
  ],
  PCB: [
    "medical",
    "pharmacy",
    "management",
    "law",
    "design",
    "commerce",
    "computer-applications",
    "arts-humanities",
  ],
  PCMB: [
    "engineering",
    "medical",
    "pharmacy",
    "design",
    "management",
    "law",
    "commerce",
    "computer-applications",
    "arts-humanities",
  ],
  Commerce: [
    "commerce",
    "management",
    "law",
    "design",
    "computer-applications",
    "arts-humanities",
  ],
  Arts: [
    "arts-humanities",
    "law",
    "management",
    "design",
    "commerce",
    "computer-applications",
  ],
};

/**
 * Pure deterministic filtering & scoring in code.
 * Never invents colleges; operates strictly on verified non-sample published colleges.
 */
export function buildDeterministicShortlist(
  input: RecommenderInput,
  verifiedColleges: College[],
  domains: Domain[],
  limit = 4
): ShortlistedMatch[] {
  const domainIdBySlug = new Map(domains.map((d) => [d.slug, d.id]));
  const allowedDomainSlugs =
    STREAM_DOMAIN_COMPATIBILITY[input.stream] ?? [];
  const allowedDomainIds = new Set(
    allowedDomainSlugs
      .map((slug) => domainIdBySlug.get(slug))
      .filter((id): id is string => Boolean(id))
  );

  const requestedDomainId = input.domainSlug
    ? domainIdBySlug.get(input.domainSlug)
    : undefined;

  const candidates = verifiedColleges.filter((college) => {
    // Domain filter
    if (requestedDomainId && !college.domainIds.includes(requestedDomainId)) {
      return false;
    }

    // Stream compatibility check when domain filter isn't explicitly overriding
    if (
      !requestedDomainId &&
      allowedDomainIds.size > 0 &&
      !college.domainIds.some((id) => allowedDomainIds.has(id))
    ) {
      return false;
    }

    // Budget cap check
    if (
      typeof input.budgetMaxINR === "number" &&
      input.budgetMaxINR > 0 &&
      college.minAnnualFeeINR > input.budgetMaxINR
    ) {
      return false;
    }

    return true;
  });

  const scored: ShortlistedMatch[] = candidates.map((college) => {
    let score = 50;
    const reasons: string[] = [];

    if (
      input.preferredState &&
      college.location.state.toLowerCase() ===
        input.preferredState.toLowerCase()
    ) {
      score += 22;
      reasons.push(`Located in your preferred state (${college.location.state})`);
    } else {
      reasons.push(`Located in ${college.location.city}, ${college.location.state}`);
    }

    if (
      typeof input.budgetMaxINR === "number" &&
      input.budgetMaxINR > 0 &&
      college.minAnnualFeeINR <= input.budgetMaxINR
    ) {
      score += 18;
      reasons.push(
        `Starting annual fee (${formatINR(college.minAnnualFeeINR)}) fits within your ${formatINR(input.budgetMaxINR)} budget`
      );
    }

    if (
      input.examName &&
      college.examNames.some((ex) =>
        ex.toLowerCase().includes(input.examName!.trim().toLowerCase())
      )
    ) {
      score += 15;
      reasons.push(`Accepts ${input.examName}`);
    }

    if (college.nirfRank && college.nirfRank <= 50) {
      score += Math.max(2, 12 - Math.floor(college.nirfRank / 5));
      reasons.push(`NIRF #${college.nirfRank}`);
    }

    const avgPkg = getLatestAveragePlacement(college);
    if (avgPkg > 0) {
      score += Math.min(12, Math.round(avgPkg / 2));
    }

    if (input.percentage12th >= 85 && college.ownership === "government") {
      score += 8;
    }

    return {
      college,
      score,
      deterministicReason: `${reasons.join(". ")}.`,
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
