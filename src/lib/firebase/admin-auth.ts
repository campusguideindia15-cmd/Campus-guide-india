import { getAuth, type Auth } from "firebase-admin/auth";
import { getAdminApp } from "@/lib/firebase/admin";

/**
 * Isolated helper so public routes that only read Firestore never pull
 * `firebase-admin/auth` (and its `jwks-rsa` / `jose` deps) into their bundle.
 */
export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}
