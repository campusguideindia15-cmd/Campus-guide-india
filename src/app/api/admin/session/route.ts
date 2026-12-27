import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  getAdminDb,
  hasFirebaseAdminConfig,
} from "@/lib/firebase/admin";
import { getAdminAuth } from "@/lib/firebase/admin-auth";
import {
  ADMIN_SESSION_COOKIE,
  SESSION_EXPIRES_IN_MS,
} from "@/lib/firebase/session";
import { checkAdminAuthRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/security/origin";
import type { AdminUser } from "@/types";

const sessionBodySchema = z.object({
  idToken: z.string().min(20),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const rate = await checkAdminAuthRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: rate.reason || "Too many sign-in attempts." },
      { status: rate.mode === "unconfigured_prod" ? 503 : 429 }
    );
  }

  if (!hasFirebaseAdminConfig()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured on the server." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = sessionBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing ID token." }, { status: 400 });
  }

  try {
    const auth = getAdminAuth();
    const decoded = await auth.verifyIdToken(parsed.data.idToken, true);

    const db = getAdminDb();
    const userRef = db.collection("users").doc(decoded.uid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json(
        { error: "Access denied. This account is not on the admin allow-list." },
        { status: 403 }
      );
    }

    const userData = userSnap.data() as AdminUser;
    if (!userData.active) {
      return NextResponse.json(
        { error: "This admin account is deactivated." },
        { status: 403 }
      );
    }

    const sessionCookie = await auth.createSessionCookie(parsed.data.idToken, {
      expiresIn: SESSION_EXPIRES_IN_MS,
    });

    await userRef.update({ lastLoginAt: new Date().toISOString() });

    const response = NextResponse.json({
      ok: true,
      role: userData.role,
      displayName: userData.displayName,
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(SESSION_EXPIRES_IN_MS / 1000),
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (sessionCookie && hasFirebaseAdminConfig()) {
    try {
      const decoded = await getAdminAuth().verifySessionCookie(sessionCookie);
      await getAdminAuth().revokeRefreshTokens(decoded.uid);
    } catch {
      // Ignore expired cookies
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
