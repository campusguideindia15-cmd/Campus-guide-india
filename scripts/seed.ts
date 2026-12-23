import fs from "node:fs";
import path from "node:path";
import { getAdminDb, hasFirebaseAdminConfig } from "../src/lib/firebase/admin";
import { seedDomains } from "../src/data/seed/domains";
import { seedExams } from "../src/data/seed/exams";
import { seedCourses } from "../src/data/seed/courses";
import { seedColleges } from "../src/data/seed/colleges";
import { seedBlogPosts } from "../src/data/seed/blogPosts";
import { recomputeCollegeDenormalizedFields } from "../src/lib/repositories/denormalize";

function loadEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main(): Promise<void> {
  loadEnvFile(path.resolve(process.cwd(), ".env.local"));
  loadEnvFile(path.resolve(process.cwd(), ".env"));

  const isForce = process.argv.includes("--force");
  if (process.env.NODE_ENV === "production" && !isForce) {
    console.error(
      "Refusing to seed sample data when NODE_ENV === 'production'. Pass --force to override."
    );
    process.exit(1);
  }

  if (!hasFirebaseAdminConfig()) {
    console.error(
      "Missing Firebase Admin credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) in .env.local."
    );
    process.exit(1);
  }

  const db = getAdminDb();
  const examsById = new Map(seedExams.map((e) => [e.id, e]));

  const writeCollection = async <T extends { id: string }>(
    collectionName: string,
    items: T[],
    transform?: (item: T) => T
  ) => {
    const batch = db.batch();
    for (const item of items) {
      const prepared = transform ? transform(item) : item;
      const docRef = db.collection(collectionName).doc(item.id);
      batch.set(
        docRef,
        {
          ...prepared,
          isSample: true,
        },
        { merge: true }
      );
    }
    await batch.commit();
    console.info(`Seeded ${items.length} sample docs into '${collectionName}'.`);
  };

  await writeCollection("domains", seedDomains);
  await writeCollection("exams", seedExams);
  await writeCollection("courses", seedCourses);
  await writeCollection("colleges", seedColleges, (college) => ({
    ...recomputeCollegeDenormalizedFields(college, examsById),
    verified: false,
    isSample: true,
  }));
  await writeCollection("blogPosts", seedBlogPosts);

  console.info("Firestore sample seeding completed idempotently.");
}

main().catch((err) => {
  console.error("Seed script failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
