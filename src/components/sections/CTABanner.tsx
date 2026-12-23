import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface CTABannerProps {
  title?: string;
  subtitle?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function CTABanner({
  title = "Unsure which college fits your Class 12 score and budget?",
  subtitle = "Speak 1-on-1 with our admission counsellors to get a personalized, realistic shortlist across Government and Private universities in India.",
  primaryLabel = "Get Free Counselling",
  primaryHref = "/counselling",
  secondaryLabel = "Explore Colleges",
  secondaryHref = "/colleges",
}: CTABannerProps) {
  return (
    <section className="rounded-3xl bg-gradient-to-br from-brand-blue-900 via-brand-blue-800 to-brand-blue-950 p-6 text-white shadow-md sm:p-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-200">
            Free Student Support
          </span>
          <h2 className="mt-3 font-heading text-2xl font-bold leading-tight sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
          <Link href={primaryHref}>
            <Button variant="accent" size="lg" fullWidth>
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              {primaryLabel}
            </Button>
          </Link>
          <Link href={secondaryHref}>
            <Button
              variant="outline"
              size="lg"
              fullWidth
              className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:border-white/50"
            >
              {secondaryLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
