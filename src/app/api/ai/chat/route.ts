import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedPublishedDatabase } from "@/lib/ai/grounding";
import {
  logChatbotQuestion,
  processStudentChatQuestion,
} from "@/lib/ai/chatService";
import { checkAIRateLimitAndDailyCap, getClientIp } from "@/lib/rate-limit";

const chatInputSchema = z.object({
  question: z.string().trim().min(2).max(400),
});

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rate = await checkAIRateLimitAndDailyCap(`chat:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: true,
        answer:
          rate.reason || "Our assistant is busy, please book free counselling.",
        answeredFromDb: false,
        flaggedPromptInjection: false,
        emptyDatabase: false,
        suggestCounselling: true,
        matchedColleges: [],
        fallbackBusy: true,
      },
      { status: 200 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = chatInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a question between 2 and 400 characters." },
      { status: 400 }
    );
  }

  const dbSnapshot = await getVerifiedPublishedDatabase();
  const result = await processStudentChatQuestion(
    parsed.data.question,
    dbSnapshot
  );

  const matchedIds = dbSnapshot.colleges
    .filter((c) => result.matchedColleges.some((m) => m.slug === c.slug))
    .map((c) => c.id);

  await logChatbotQuestion({
    question: parsed.data.question,
    answeredFromDb: result.answeredFromDb,
    flaggedPromptInjection: result.flaggedPromptInjection,
    matchedCollegeIds: matchedIds,
  });

  return NextResponse.json(result);
}
