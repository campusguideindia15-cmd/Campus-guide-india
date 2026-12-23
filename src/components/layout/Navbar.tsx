"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { GraduationCap, Menu, PhoneCall, Search, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-brand-blue-900 focus-visible:rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-800 text-white shadow-xs">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-heading text-base font-bold tracking-tight text-brand-blue-950 sm:text-lg">
              Campus Guide<span className="text-brand-orange-700">.india</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Class 12 Career &amp; Admission Portal
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {siteConfig.navLinks.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-blue-50 font-semibold text-brand-blue-800"
                    : "text-slate-700 hover:bg-slate-100 hover:text-brand-blue-800"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/colleges"
            aria-label="Search colleges"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-brand-blue-800"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/counselling">
            <Button variant="accent" size="sm">
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Get Free Counselling
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/colleges"
            aria-label="Search colleges"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-50"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {siteConfig.navLinks.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-medium",
                    active
                      ? "bg-brand-blue-50 font-semibold text-brand-blue-800"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3">
              <Link href="/counselling" onClick={() => setMobileOpen(false)}>
                <Button variant="accent" fullWidth>
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Get Free Counselling
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
