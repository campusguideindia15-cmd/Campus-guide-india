"use client";

import { siteConfig } from "@/config/site";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type ConsentDecision = "accepted" | "essential_only" | null;

export function getStoredCookieConsent(): ConsentDecision {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(siteConfig.consent.cookieStorageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { decision?: ConsentDecision };
    return parsed.decision ?? null;
  } catch {
    return null;
  }
}

export function setStoredCookieConsent(
  decision: "accepted" | "essential_only"
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      siteConfig.consent.cookieStorageKey,
      JSON.stringify({
        decision,
        version: siteConfig.consent.version,
        timestamp: new Date().toISOString(),
      })
    );
    window.dispatchEvent(
      new CustomEvent("cgi-consent-updated", { detail: decision })
    );
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

/**
 * Fires optional GA4 / Meta Pixel analytics events only when consent was accepted
 * and the corresponding script was loaded via env variables.
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  if (getStoredCookieConsent() !== "accepted") return;

  if (typeof window.gtag === "function" && siteConfig.analytics.gaMeasurementId) {
    window.gtag("event", eventName, params ?? {});
  }

  if (typeof window.fbq === "function" && siteConfig.analytics.metaPixelId) {
    window.fbq("trackCustom", eventName, params ?? {});
  }
}
