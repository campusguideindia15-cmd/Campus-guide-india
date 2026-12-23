"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ShieldCheck } from "lucide-react";
import {
  getStoredCookieConsent,
  setStoredCookieConsent,
  type ConsentDecision,
} from "@/lib/analytics";
import { Button } from "@/components/ui/Button";

function subscribe(callback: () => void): () => void {
  window.addEventListener("cgi-consent-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cgi-consent-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientSnapshot(): ConsentDecision | "unset" {
  return getStoredCookieConsent() ?? "unset";
}

function getServerSnapshot(): ConsentDecision | "unset" {
  return null;
}

export function CookieConsentBanner() {
  const consent = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  if (consent !== "unset") return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie and analytics consent"
      className="fixed inset-x-0 bottom-2 z-50 mx-auto max-w-4xl px-3 sm:bottom-4 sm:px-4"
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue-800">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            We use essential storage to keep your compare list and form progress,
            plus optional analytics cookies (GA4/Meta Pixel) if you accept. Read
            our{" "}
            <Link
              href="/privacy-policy"
              className="font-semibold text-brand-blue-800 underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStoredCookieConsent("essential_only")}
          >
            Essential Only
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setStoredCookieConsent("accepted")}
          >
            Accept Analytics
          </Button>
        </div>
      </div>
    </aside>
  );
}
