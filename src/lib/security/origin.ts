import { siteConfig } from "@/config/site";

/**
 * Verifies that state-changing admin requests originate from the same site origin
 * to protect cookie-authenticated endpoints against CSRF.
 */
export function verifySameOrigin(request: Request): boolean {
  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");
  const hostHeader =
    request.headers.get("x-forwarded-host") || request.headers.get("host");

  const allowedOrigins = new Set<string>();
  try {
    allowedOrigins.add(new URL(siteConfig.url).origin);
  } catch {
    // Ignore malformed NEXT_PUBLIC_SITE_URL
  }

  if (hostHeader) {
    allowedOrigins.add(`https://${hostHeader}`);
    if (process.env.NODE_ENV !== "production") {
      allowedOrigins.add(`http://${hostHeader}`);
    }
  }

  if (originHeader) {
    return allowedOrigins.has(originHeader);
  }

  if (refererHeader) {
    try {
      return allowedOrigins.has(new URL(refererHeader).origin);
    } catch {
      return false;
    }
  }

  // Non-browser curl/SSR without Origin/Referer: reject in production, allow if explicit host check fails only when origin present
  return process.env.NODE_ENV !== "production";
}
