import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  GitCompareArrows,
  MessageCircle,
  Search,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Counselling Request Confirmed",
    description:
      "Your Class 12 admission counselling request has been received by Campus Guide.india.",
    path: "/counselling/success",
  }),
  robots: { index: false, follow: false },
};

interface SuccessPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CounsellingSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const sp = await searchParams;
  const ref = typeof sp.ref === "string" ? sp.ref : "";
  const isRepeat = sp.repeat === "1";
  const isPreview = sp.preview === "1";

  const cleanNumber = siteConfig.contact.whatsappNumber.replace(/[^\d]/g, "");
  const waHref = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    `Hi Campus Guide.india, I just submitted my counselling form (Ref: ${ref || "N/A"}).`
  )}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Badge variant="emerald">Counselling Request Confirmed</Badge>
          {isPreview ? (
            <Badge variant="sample">Local Preview Mode (Firestore Unconfigured)</Badge>
          ) : null}
        </div>

        <h1 className="mt-4 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
          Thank You! Your Counselling Slot Is Booked
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {isRepeat
            ? "We noticed a previous inquiry from your mobile number and linked this updated request to our counselling queue so your advisor has your latest preferences."
            : "An academic counsellor from Campus Guide.india will review your Class 12 profile and contact you during your preferred callback window."}
        </p>

        {ref ? (
          <p className="mt-4 inline-block rounded-xl bg-slate-100 px-4 py-2 font-mono text-xs font-semibold text-slate-700">
            Reference ID: {ref}
          </p>
        ) : null}

        <div className="mt-8 grid gap-4 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Clock className="h-5 w-5 text-brand-orange-600" aria-hidden="true" />
            <h2 className="mt-2 font-heading text-sm font-bold text-slate-900">
              1. Profile Review
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              We match your stream, 12th %, and budget against active seat
              matrices.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <MessageCircle
              className="h-5 w-5 text-brand-orange-600"
              aria-hidden="true"
            />
            <h2 className="mt-2 font-heading text-sm font-bold text-slate-900">
              2. Callback / WhatsApp
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Expect a call or WhatsApp message within 24 business hours.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <GitCompareArrows
              className="h-5 w-5 text-brand-orange-600"
              aria-hidden="true"
            />
            <h2 className="mt-2 font-heading text-sm font-bold text-slate-900">
              3. Shortlist PDF
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Compare 3–5 Dream, Target, and Safe colleges with exact fee
              breakdowns.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={waHref} target="_blank" rel="noopener noreferrer">
            <Button
              variant="outline"
              className="border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message Us on WhatsApp
            </Button>
          </a>
          <Link href="/colleges">
            <Button variant="primary">
              <Search className="h-4 w-4" aria-hidden="true" />
              Explore More Colleges
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
