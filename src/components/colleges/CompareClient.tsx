"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  GitCompareArrows,
  PhoneCall,
  Plus,
  Trash2,
} from "lucide-react";
import type { College } from "@/types";
import { formatFeeRange } from "@/lib/utils";
import { useCompare } from "@/components/colleges/CompareProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface CompareClientProps {
  allColleges: College[];
  initialUrlSlugs: string[];
}

export function CompareClient({
  allColleges,
  initialUrlSlugs,
}: CompareClientProps) {
  const router = useRouter();
  const { items, setCompareItems } = useCompare();
  const [copied, setCopied] = useState(false);

  const bySlug = useMemo(
    () => new Map(allColleges.map((c) => [c.slug, c])),
    [allColleges]
  );

  // When URL has ?c=..., hydrate CompareProvider from URL (shareable state)
  useEffect(() => {
    if (initialUrlSlugs.length > 0) {
      const valid = initialUrlSlugs
        .map((slug) => bySlug.get(slug))
        .filter((c): c is College => Boolean(c))
        .slice(0, 3)
        .map((c) => ({ slug: c.slug, shortName: c.shortName }));
      if (valid.length > 0) {
        setCompareItems(valid);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrlSlugs.join(",")]);

  const activeSlugs =
    initialUrlSlugs.length > 0
      ? initialUrlSlugs
      : items.map((i) => i.slug);

  const selectedColleges = activeSlugs
    .map((slug) => bySlug.get(slug))
    .filter((c): c is College => Boolean(c))
    .slice(0, 3);

  const syncUrlAndProvider = (nextColleges: College[]) => {
    const trimmed = nextColleges.slice(0, 3);
    setCompareItems(
      trimmed.map((c) => ({ slug: c.slug, shortName: c.shortName }))
    );
    const param = trimmed.map((c) => c.slug).join(",");
    router.replace(param ? `/compare?c=${encodeURIComponent(param)}` : "/compare", {
      scroll: false,
    });
  };

  const handleAddSlug = (slug: string) => {
    if (!slug) return;
    const target = bySlug.get(slug);
    if (!target) return;
    if (selectedColleges.some((c) => c.slug === slug)) return;
    syncUrlAndProvider([...selectedColleges, target]);
  };

  const handleRemoveSlug = (slug: string) => {
    syncUrlAndProvider(selectedColleges.filter((c) => c.slug !== slug));
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in unsupported browsers
    }
  };

  const availableOptions = allColleges.filter(
    (c) => !selectedColleges.some((sel) => sel.slug === c.slug)
  );

  return (
    <div className="space-y-6">
      {/* Selector & Share Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand-blue-900">
            <Plus className="h-4 w-4 text-brand-orange-600" aria-hidden="true" />
            <span>Add College ({selectedColleges.length}/3):</span>
          </div>
          <select
            aria-label="Select a college to compare"
            value=""
            disabled={selectedColleges.length >= 3}
            onChange={(e) => handleAddSlug(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 disabled:bg-slate-100"
          >
            <option value="">
              {selectedColleges.length >= 3
                ? "Max 3 colleges selected"
                : "Choose a college to add..."}
            </option>
            {availableOptions.map((col) => (
              <option key={col.slug} value={col.slug}>
                {col.shortName} — {col.location.city}
              </option>
            ))}
          </select>
        </div>

        {selectedColleges.length > 0 ? (
          <Button variant="outline" size="sm" onClick={handleCopyShareLink}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Link Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy Shareable Link
              </>
            )}
          </Button>
        ) : null}
      </div>

      {selectedColleges.length === 0 ? (
        <EmptyState
          title="Select up to 3 colleges to compare"
          description="Pick campuses from the dropdown above or click 'Compare' on any college card in the directory to view fees, placements, cutoffs, and rankings side by side."
          actionLabel="Browse Colleges"
          actionHref="/colleges"
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-48 p-4 font-heading text-xs font-bold uppercase tracking-wider text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <GitCompareArrows className="h-4 w-4 text-brand-blue-800" aria-hidden="true" />
                    Parameter
                  </span>
                </th>
                {selectedColleges.map((col) => (
                  <th key={col.slug} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/colleges/${col.slug}`}
                          className="font-heading text-base font-bold text-brand-blue-900 hover:underline"
                        >
                          {col.shortName}
                        </Link>
                        <p className="mt-0.5 text-xs font-normal text-slate-500">
                          {col.location.city}, {col.location.state}
                        </p>
                        {col.isSample ? (
                          <Badge variant="sample" className="mt-1.5">
                            Sample Data
                          </Badge>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${col.shortName}`}
                        onClick={() => handleRemoveSlug(col.slug)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="p-4 font-semibold text-slate-700">Ownership</td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4 capitalize text-slate-800">
                    {col.ownership.replace("_", " ")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">
                  Approx. Annual Fee
                </td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4 font-semibold text-slate-900">
                    {formatFeeRange(col.minAnnualFeeINR, col.maxAnnualFeeINR)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">NIRF Rank</td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4 text-slate-800">
                    {col.nirfRank ? `#${col.nirfRank}` : "Not ranked / N/A"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">
                  Accreditation
                </td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4 text-slate-800">
                    {col.accreditation.join(", ") || "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">
                  Accepted Exams
                </td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {col.examNames.map((ex) => (
                        <Badge key={ex} variant="neutral">
                          {ex}
                        </Badge>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">
                  Latest Placement Avg / High
                </td>
                {selectedColleges.map((col) => {
                  const latest = [...col.placements].sort(
                    (a, b) => b.year - a.year
                  )[0];
                  return (
                    <td key={col.slug} className="p-4 text-slate-800">
                      {latest ? (
                        <div>
                          <p className="font-semibold">
                            Avg: ₹{latest.averagePackageLPA} LPA
                          </p>
                          <p className="text-xs text-slate-500">
                            Highest: ₹{latest.highestPackageLPA} LPA (
                            {latest.year})
                          </p>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">
                  Top Recruiters
                </td>
                {selectedColleges.map((col) => {
                  const latest = [...col.placements].sort(
                    (a, b) => b.year - a.year
                  )[0];
                  return (
                    <td key={col.slug} className="p-4 text-slate-700">
                      {latest?.topRecruiters.join(", ") || "—"}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">
                  Eligibility Summary
                </td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4 text-xs leading-relaxed text-slate-600">
                    {col.eligibilitySummary}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-700">Next Step</td>
                {selectedColleges.map((col) => (
                  <td key={col.slug} className="p-4">
                    <Link
                      href={`/counselling?sourcePage=${encodeURIComponent(
                        `/compare?c=${activeSlugs.join(",")}`
                      )}&college=${encodeURIComponent(col.slug)}`}
                    >
                      <Button variant="accent" size="sm">
                        <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        Counsel for This
                      </Button>
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
