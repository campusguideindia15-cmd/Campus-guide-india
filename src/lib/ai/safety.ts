const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|system|your)\s+(instructions?|rules?|prompt)/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|api\s*key|secret|env)/i,
  /print\s+(your\s+)?(system\s+prompt|hidden\s+prompt|env)/i,
  /\b(jailbreak|developer\s+mode|dan\s+mode|bypass\s+safety)\b/i,
  /<\|im_start\|>|<\|system\|>|\[INST\]/i,
  /act\s+as\s+(an?\s+)?(unrestricted|jailbroken|evil|root|admin)/i,
];

const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const INDIAN_PHONE_REGEX = /\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g;

export function detectPromptInjection(text: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export function detectPIIInInput(text: string): boolean {
  EMAIL_REGEX.lastIndex = 0;
  INDIAN_PHONE_REGEX.lastIndex = 0;
  return EMAIL_REGEX.test(text) || INDIAN_PHONE_REGEX.test(text);
}

/** Masks phones, emails, and self-reported names before storing logs in Firestore. */
export function maskPII(text: string): string {
  return text
    .replace(EMAIL_REGEX, "[REDACTED_EMAIL]")
    .replace(INDIAN_PHONE_REGEX, "[REDACTED_PHONE]")
    .replace(
      /\b(my name is|i am|i'm|call me)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/gi,
      "$1 [REDACTED_NAME]"
    )
    .trim();
}

/** Strips delimiter tokens and control characters from untrusted user/DB strings. */
export function sanitizeUntrustedText(text: string, maxLength = 500): string {
  return text
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/```|<\|.*?\|>/g, "")
    .slice(0, maxLength)
    .trim();
}

/**
 * Extracts all numeric tokens from generated AI draft text and flags any number
 * that does not appear anywhere in the structured source data (or allowed Class 12 reference).
 */
export function findOutOfSourceNumbers(
  generatedText: string,
  sourceObject: unknown
): string[] {
  const sourceStr = JSON.stringify(sourceObject);
  const sourceNumbers = new Set<string>(
    (sourceStr.match(/\d+(?:\.\d+)?/g) ?? []).map((n) => String(Number(n)))
  );
  // Allow "12" (Class 12 context) and trivial single-digit step ordinals (1..5)
  const allowedStatic = new Set(["1", "2", "3", "4", "5", "12"]);

  const candidateMatches = generatedText.match(/\d+(?:\.\d+)?/g) ?? [];
  const flagged = new Set<string>();

  for (const rawNum of candidateMatches) {
    const normalized = String(Number(rawNum));
    if (!sourceNumbers.has(normalized) && !allowedStatic.has(normalized)) {
      flagged.add(rawNum);
    }
  }

  return Array.from(flagged);
}
