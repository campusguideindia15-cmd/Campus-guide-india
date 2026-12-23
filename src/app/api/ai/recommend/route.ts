import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AIUnavailableError,
  generateStructuredAI,
  hasAIProviderConfig,
} from "@/lib/ai/client";
import { getVerifiedPublishedDatabase } from "@/lib/ai/grounding";
import { buildDeterministicShortlist } from "@/lib/ai/recommender";
import {
  findOutOfSourceNumbers,
  sanitizeUntrustedText,
} from "@/lib/ai/safety";
import { checkAIRateLimitAndDailyCap, getClientIp } from "@/lib/rate-limit";
import { formatFeeRange } from "@/lib/utils";

const recommendInputSchema = z.object({
  stream: z.enum(["PCM", "PCB", "PCMB", "Commerce", "Arts"]),
  percentage12th: z.coerce.number().min(35).max(100),
  domainSlug: z.string().trim().max(80).optional().default(""),
  budgetMaxINR: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
  preferredState: z.string().trim().max(80).optional().default(""),
  examName: z.string().trim().max(80).optional().default(""),
});

const explainOutputSchema = z.object({
  explanations: z.array(
    z.object({
      slug: z.string().trim().min(1),
      reason: z.string().trim().min(10).max(320),
    })
  ),
});

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rate = await checkAIRateLimitAndDailyCap(`recommend:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: true,
        emptyDatabase: false,
        recommendations: [],
        fallbackMessage:
          rate.reason || "Our assistant is busy, please book free counselling.",
      },
      { status: 200 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = recommendInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your stream, percentage, and budget inputs." },
      { status: 400 }
    );
  }

  const input = {
    ...parsed.data,
    preferredState: sanitizeUntrustedText(parsed.data.preferredState, 80),
    examName: sanitizeUntrustedText(parsed.data.examName, 80),
  };

  const dbData = await getVerifiedPublishedDatabase();
  if (dbData.colleges.length === 0) {
    return NextResponse.json({
      ok: true,
      emptyDatabase: true,
      recommendations: [],
      message:
        "No verified published colleges are available yet. Please book a free counselling call for personalized options.",
    });
  }

  const shortlist = buildDeterministicShortlist(
    input,
    dbData.colleges,
    dbData.domains,
    4
  );

  if (shortlist.length === 0) {
    return NextResponse.json({
      ok: true,
      emptyDatabase: false,
      recommendations: [],
      message:
        "No verified colleges matched all of your criteria. Try increasing your budget or book free counselling for custom alternatives.",
    });
  }

  const reasonBySlug = new Map<string, string>(
    shortlist.map((m) => [m.college.slug, m.deterministicReason])
  );

  if (hasAIProviderConfig()) {
    try {
      const shortlistFacts = shortlist.map(({ college: c }) => ({
        slug: c.slug,
        name: c.name,
        city: c.location.city,
        state: c.location.state,
        ownership: c.ownership,
        nirfRank: c.nirfRank,
        minAnnualFeeINR: c.minAnnualFeeINR,
        maxAnnualFeeINR: c.maxAnnualFeeINR,
        annualFeeRange: formatFeeRange(c.minAnnualFeeINR, c.maxAnnualFeeINR),
        examNames: c.examNames,
        eligibilitySummary: c.eligibilitySummary,
      }));
      const factsBySlug = new Map(shortlistFacts.map((f) => [f.slug, f]));

      const { data } = await generateStructuredAI({
        systemInstruction: [
          "You explain why pre-selected colleges match a Class 12 student's profile.",
          "CRITICAL RULES:",
          "1. Return explanations ONLY for the exact `slug` values in `shortlistFacts`. NEVER invent colleges or slugs.",
          "2. Do NOT guarantee admission or invent fees, cutoffs, or rankings not in `shortlistFacts`.",
          "3. Keep each reason concise (1-2 sentences) and grounded in the facts provided.",
        ].join("\n"),
        userPayload: {
          studentProfile: input,
          shortlistFacts,
        },
        schema: explainOutputSchema,
        temperature: 0.2,
      });

      for (const item of data.explanations) {
        const fact = factsBySlug.get(item.slug);
        if (!fact) continue;
        // Out-of-source number check: fall back to deterministic reason if model invents numbers
        const unverified = findOutOfSourceNumbers(item.reason, {
          fact,
          studentProfile: input,
        });
        if (unverified.length === 0) {
          reasonBySlug.set(item.slug, item.reason);
        }
      }
    } catch (err) {
      if (!(err instanceof AIUnavailableError)) {
        console.error("Recommender explanation error", {
          error: err instanceof Error ? err.message : "unknown",
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    emptyDatabase: false,
    disclaimer: "Based on the data we have — no guarantees of admission.",
    recommendations: shortlist.map(({ college }) => ({
      slug: college.slug,
      name: college.name,
      shortName: college.shortName,
      city: college.location.city,
      state: college.location.state,
      ownership: college.ownership,
      feeRange: formatFeeRange(
        college.minAnnualFeeINR,
        college.maxAnnualFeeINR
      ),
      reason: reasonBySlug.get(college.slug) || "",
    })),
  });
}
