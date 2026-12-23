"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GitCompareArrows,
  IndianRupee,
  MapPin,
  TrendingUp,
} from "lucide-react";
import type { College } from "@/types";
import { cn, formatFeeRange } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const ownershipLabels: Record<College["ownership"], string> = {
  government: "Government",
  private: "Private",
  deemed: "Deemed Univ.",
  public_private: "PPP / Joint",
};

interface CollegeCardProps {
  college: College;
  isCompared?: boolean;
  onToggleCompare?: (college: College) => void;
}

export function CollegeCard({
  college,
  isCompared = false,
  onToggleCompare,
}: CollegeCardProps) {
  const latestPlacement =
    college.placements && college.placements.length > 0
      ? [...college.placements].sort((a, b) => b.year - a.year)[0]
      : null;

  const showVerified = Boolean(!college.isSample && college.verified);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-md">
      {/* Thumbnail */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-blue-50">
        <Image
          src={college.thumbnailUrl || "/images/campus-placeholder.svg"}
          alt={college.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge
              variant={
                college.ownership === "government" ? "emerald" : "blue"
              }
              className="bg-white/95 backdrop-blur-xs"
            >
              {ownershipLabels[college.ownership]}
            </Badge>
            {college.isSample ? (
              <Badge variant="sample" className="shadow-xs">
                Sample Data
              </Badge>
            ) : showVerified ? (
              <Badge variant="emerald" className="bg-white/95 backdrop-blur-xs">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Verified
              </Badge>
            ) : null}
          </div>

          {college.nirfRank ? (
            <Badge variant="orange" className="bg-white/95 backdrop-blur-xs">
              <Award className="h-3 w-3" aria-hidden="true" />
              NIRF #{college.nirfRank}
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-brand-orange-600" aria-hidden="true" />
          <span>
            {college.location.city}, {college.location.state}
          </span>
        </div>

        <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-slate-900 group-hover:text-brand-blue-800">
          <Link href={`/colleges/${college.slug}`} className="focus:outline-none">
            {college.name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {college.tagline}
        </p>

        {/* Key Stats */}
        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
          <div>
            <dt className="flex items-center gap-1 text-slate-500">
              <IndianRupee className="h-3 w-3" aria-hidden="true" />
              Annual Fee
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {formatFeeRange(college.minAnnualFeeINR, college.maxAnnualFeeINR)}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-slate-500">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
              Avg Placement
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {latestPlacement
                ? `₹${latestPlacement.averagePackageLPA} LPA (${latestPlacement.year})`
                : "See details"}
            </dd>
          </div>
        </dl>

        {/* Accepted Exams */}
        {college.examNames && college.examNames.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {college.examNames.slice(0, 3).map((exam) => (
              <Badge key={exam} variant="neutral">
                {exam}
              </Badge>
            ))}
          </div>
        ) : null}

        {/* Actions */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4 mt-5">
          {onToggleCompare ? (
            <button
              type="button"
              onClick={() => onToggleCompare(college)}
              aria-pressed={isCompared}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                isCompared
                  ? "border-brand-blue-800 bg-brand-blue-50 text-brand-blue-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
              {isCompared ? "Added" : "Compare"}
            </button>
          ) : (
            <Link
              href={`/counselling?college=${encodeURIComponent(college.slug)}`}
              className="text-xs font-semibold text-brand-orange-700 hover:underline"
            >
              Ask Counsellor
            </Link>
          )}

          <Link
            href={`/colleges/${college.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:text-brand-orange-700"
          >
            View Details
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
