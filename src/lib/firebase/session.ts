import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  getAdminDb,
  hasFirebaseAdminConfig,
} from "@/lib/firebase/admin";
import { getAdminAuth } from "@/lib/firebase/admin-auth";
import type { AdminRole, AdminUser } from "@/types";

export const ADMIN_SESSION_COOKIE = "cgi_admin_session";
export const SESSION_EXPIRES_IN_MS = 1000 * 60 * 60 * 24 * 5; // 5 days

export interface AdminSession {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
}

/**
 * Verifies the HTTP-only Firebase session cookie and checks the Firestore
 * `users` allow-list (`active === true`). Returns null if unauthenticated or inactive.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (!hasFirebaseAdminConfig()) return null;

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await getAdminAuth().verifySessionCookie(
      sessionCookie,
      true
    );
    const userDoc = await getAdminDb().collection("users").doc(decoded.uid).get();
    if (!userDoc.exists) return null;

    const userData = userDoc.data() as AdminUser;
    if (!userData.active) return null;

    return {
      uid: decoded.uid,
      email: userData.email || decoded.email || "",
      displayName: userData.displayName || "Admin",
      role: userData.role,
    };
  } catch {
    return null;
  }
}

/**
 * Server Component helper for `/admin` pages.
 * Redirects to `/admin/login` if unauthenticated, or `/admin` (or `/admin/leads`
 * for counsellors) if the role is not permitted.
 */
export async function requireAdminPage(
  allowedRoles?: AdminRole[]
): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    redirect(session.role === "counsellor" ? "/admin/leads" : "/admin");
  }

  return session;
}

/** API Route helper returning session or throwing typed HTTP error response info. */
export async function requireAdminApi(
  allowedRoles?: AdminRole[]
): Promise<
  | { ok: true; session: AdminSession }
  | { ok: false; status: 401 | 403 | 503; error: string }
> {
  if (!hasFirebaseAdminConfig()) {
    return {
      ok: false,
      status: 503,
      error: "Firebase Admin SDK is not configured.",
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      status: 401,
      error: "Unauthorized. Please sign in to the admin portal.",
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden. Your admin role does not permit this action.",
    };
  }

  return { ok: true, session };
}
