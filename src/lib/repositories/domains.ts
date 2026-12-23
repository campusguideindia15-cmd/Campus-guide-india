import { unstable_cache } from "next/cache";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { seedDomains } from "@/data/seed/domains";
import type { Domain } from "@/types";
import { serializeFirestoreData, shouldUseSeedFallback } from "./helpers";

async function fetchPublishedDomainsUncached(): Promise<Domain[]> {
  if (hasFirebaseAdminConfig()) {
    try {
      const db = getAdminDb();
      const snapshot = await db
        .collection("domains")
        .where("status", "==", "published")
        .get();
      return snapshot.docs
  .map((doc) =>
    serializeFirestoreData<Domain>({ id: doc.id, ...doc.data() })
  )
  .filter(
    (domain) =>
      process.env.NODE_ENV !== "production" ||
      domain.isSample !== true
  )
  .sort((a, b) => a.displayOrder - b.displayOrder);
    } catch (error) {
      console.error("Error fetching domains from Firestore:", error);
      if (!shouldUseSeedFallback()) return [];
    }
  }

  return shouldUseSeedFallback()
    ? [...seedDomains]
        .filter((d) => d.status === "published")
        .sort((a, b) => a.displayOrder - b.displayOrder)
    : [];
}

export const getPublishedDomains = unstable_cache(
  fetchPublishedDomainsUncached,
  ["published-domains-v1"],
  { revalidate: 300, tags: ["domains"] }
);

export async function getDomainBySlug(slug: string): Promise<Domain | null> {
  const all = await getPublishedDomains();
  return all.find((d) => d.slug === slug) ?? null;
}
