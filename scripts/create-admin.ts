import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import {
  getAdminDb,
  hasFirebaseAdminConfig,
} from "../src/lib/firebase/admin";
import { getAdminAuth } from "../src/lib/firebase/admin-auth";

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

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return undefined;
}

async function main(): Promise<void> {
  loadEnvFile(path.resolve(process.cwd(), ".env.local"));
  loadEnvFile(path.resolve(process.cwd(), ".env"));

  if (!hasFirebaseAdminConfig()) {
    console.error(
      "Missing Firebase Admin credentials in .env.local (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)."
    );
    process.exit(1);
  }

  let email = getArg("--email") || process.env.ADMIN_EMAIL;
  let password = getArg("--password") || process.env.ADMIN_PASSWORD;
  let displayName = getArg("--name") || process.env.ADMIN_NAME || "Super Admin";

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!email) {
        email = (await rl.question("Admin Email: ")).trim();
      }
      if (!password) {
        password = (await rl.question("Admin Password (min 8 chars): ")).trim();
      }
      const enteredName = (
        await rl.question(`Display Name [${displayName}]: `)
      ).trim();
      if (enteredName) displayName = enteredName;
    } finally {
      rl.close();
    }
  }

  if (!email || !password || password.length < 8) {
    console.error("Valid email and password (at least 8 characters) are required.");
    process.exit(1);
  }

  const auth = getAdminAuth();
  const db = getAdminDb();

  let uid: string;
  try {
    const existing = await auth.getUserByEmail(email);
    uid = existing.uid;
    await auth.updateUser(uid, { password, displayName });
    console.info(`Updated existing Firebase Auth user (${uid}).`);
  } catch {
    const created = await auth.createUser({
      email,
      password,
      displayName,
      emailVerified: true,
    });
    uid = created.uid;
    console.info(`Created Firebase Auth user (${uid}).`);
  }

  await auth.setCustomUserClaims(uid, { role: "super_admin" });

  const nowIso = new Date().toISOString();
  await db.collection("users").doc(uid).set(
    {
      uid,
      email,
      displayName,
      role: "super_admin",
      active: true,
      createdAt: nowIso,
      lastLoginAt: null,
    },
    { merge: true }
  );

  console.info(`Granted 'super_admin' allow-list access in users/${uid}.`);
}

main().catch((err) => {
  console.error("create-admin failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
