import { z } from "zod";

export class AIUnavailableError extends Error {
  constructor(message = "Our assistant is busy, please book free counselling.") {
    super(message);
    this.name = "AIUnavailableError";
  }
}

export function hasAIProviderConfig(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

interface GenerateJsonOptions<T> {
  systemInstruction: string;
  userPayload: unknown;
  schema: z.ZodType<T>;
  temperature?: number;
  maxOutputTokens?: number;
}

const REQUEST_TIMEOUT_MS = 14_000;

function sanitizeErrorMessage(raw: string): string {
  return raw.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_KEY]");
}

async function callGeminiOnce(
  model: string,
  apiKey: string,
  systemInstruction: string,
  userContent: string,
  temperature: number,
  maxOutputTokens: number
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userContent }],
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`LLM HTTP ${response.status}`);
    }

    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Empty LLM response text");
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Server-only structured JSON LLM caller configured via GEMINI_MODEL.
 * Retries once with backoff and never leaks API keys in logs or errors.
 */
export async function generateStructuredAI<T>({
  systemInstruction,
  userPayload,
  schema,
  temperature = 0.2,
  maxOutputTokens = 1200,
}: GenerateJsonOptions<T>): Promise<{ data: T; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AIUnavailableError();
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const serializedInput = JSON.stringify(userPayload);

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      if (attempt > 0) {
        await sleep(700);
      }
      const rawText = await callGeminiOnce(
        model,
        apiKey,
        systemInstruction,
        serializedInput,
        temperature,
        maxOutputTokens
      );
      const parsedJson = JSON.parse(rawText) as unknown;
      const validated = schema.safeParse(parsedJson);
      if (!validated.success) {
        throw new Error("Model JSON failed Zod schema validation");
      }
      return { data: validated.data, model };
    } catch (err) {
      lastError = err;
    }
  }

  console.error("Server AI call failed after retry", {
    model,
    reason: sanitizeErrorMessage(
      lastError instanceof Error ? lastError.message : "unknown"
    ),
  });
  throw new AIUnavailableError();
}
