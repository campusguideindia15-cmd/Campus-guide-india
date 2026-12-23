import { hasFirebaseAdminConfig } from "@/lib/firebase/admin";

/**
 * Sample seed fallback is ONLY permitted in non-production environments
 * when Firebase Admin is not yet configured.
 * Strictly excluded whenever NODE_ENV === "production".
 */
export function shouldUseSeedFallback(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  if (hasFirebaseAdminConfig()) return false;
  if (process.env.DISABLE_SAMPLE_FALLBACK === "true") return false;
  return true;
}

/** Recursively converts Firestore Timestamp-like objects into ISO strings. */
export function serializeFirestoreData<T>(value: unknown): T {
  if (value === null || value === undefined) return value as T;
  if (typeof value === "object") {
    const maybeTimestamp = value as { toDate?: () => Date };
    if (typeof maybeTimestamp.toDate === "function") {
      return maybeTimestamp.toDate().toISOString() as T;
    }
    if (Array.isArray(value)) {
      return value.map((item) => serializeFirestoreData(item)) as T;
    }
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = serializeFirestoreData(val);
    }
    return result as T;
  }
  return value as T;
}
