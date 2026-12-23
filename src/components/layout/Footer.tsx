import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-brand-blue-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange-600 text-white">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-bold">
                Campus Guide<span className="text-brand-orange-500">.india</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Helping Class 12 students and parents across India shortlist the
              right colleges, compare fees and placements, and navigate
              admissions with unbiased 1-on-1 counselling.
            </p>
          </div>

          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Popular Domains
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {siteConfig.footerDomains.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Explore &amp; Support
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {siteConfig.footerCompany.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/compare"
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Compare Colleges
                </Link>
              </li>
              <li>
                <Link
                  href="/exams"
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Entrance Exams
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Counselling Desk
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange-500"
                  aria-hidden="true"
                />
                <span>{siteConfig.contact.phoneDisplay}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange-500"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-white"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange-500"
                  aria-hidden="true"
                />
                <span>{siteConfig.contact.city}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p className="max-w-2xl leading-relaxed">
            Disclaimer: {siteConfig.name} is an independent guidance portal and
            is not an official university or exam admission authority. Fees,
            cutoffs, and dates may change—always verify with official college
            sources. No admission guarantees are made.
          </p>
        </div>
      </div>
    </footer>
  );
}
