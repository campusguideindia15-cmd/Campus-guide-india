"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PhoneCall } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export function StickyCounsellingBar() {
  const pathname = usePathname();

  if (pathname.startsWith("/counselling") || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-brand-blue-900">
              Confused after Class 12?
            </p>
            <p className="truncate text-[11px] text-slate-600">
              Free 1-on-1 college shortlisting
            </p>
          </div>
          <Link
            href="/counselling"
            onClick={() => trackEvent("sticky_cta_click", { device: "mobile" })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-orange-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-orange-800"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            Get Free Counselling
          </Link>
        </div>
      </div>

      <div className="fixed bottom-6 left-6 z-30 hidden lg:block">
        <Link
          href="/counselling"
          onClick={() =>
            trackEvent("sticky_cta_click", { device: "desktop" })
          }
          className="inline-flex items-center gap-2 rounded-full bg-brand-orange-700 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-orange-800"
        >
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          Get Free Counselling
        </Link>
      </div>
    </>
  );
}
