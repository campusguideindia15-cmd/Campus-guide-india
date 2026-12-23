"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Loader2,
  MapPin,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface RecommendationItem {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  ownership: string;
  feeRange: string;
  reason: string;
}

export function CollegeRecommender({
  hasVerifiedData = true,
}: {
  hasVerifiedData?: boolean;
}) {
  const [stream, setStream] = useState("PCM");
  const [percentage12th, setPercentage12th] = useState("82");
  const [domainSlug, setDomainSlug] = useState("");
  const [budgetMaxINR, setBudgetMaxINR] = useState("300000");
  const [preferredState, setPreferredState] = useState("");
  const [examName, setExamName] = useState("");

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecommendationItem[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [emptyDb, setEmptyDb] = useState(!hasVerifiedData);

  if (emptyDb) {
    return (
      <EmptyState
        title="Verified College Shortlist Coming Soon"
        description="Our AI recommender only shortlists verified, non-sample published colleges. While verified listings are being added, speak directly with a counsellor for a custom shortlist."
        actionLabel="Book Free Counselling"
        actionHref="/counselling?sourcePage=/recommender"
      />
    );
  }

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stream,
          percentage12th: Number(percentage12th) || 75,
          domainSlug,
          budgetMaxINR: budgetMaxINR ? Number(budgetMaxINR) : null,
          preferredState,
          examName,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        emptyDatabase?: boolean;
        recommendations?: RecommendationItem[];
        message?: string;
        fallbackMessage?: string;
        error?: string;
      };

      if (data.emptyDatabase) {
        setEmptyDb(true);
        return;
      }

      if (!res.ok) {
        setMessage(data.error || "Unable to generate shortlist right now.");
        return;
      }

      setResults(data.recommendations ?? []);
      if (data.fallbackMessage || data.message) {
        setMessage(data.fallbackMessage || data.message || null);
      }
    } catch {
      setMessage("Our assistant is busy, please book free counselling.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 rounded-3xl border border-brand-blue-200 bg-white p-6 shadow-sm sm:p-8">
      <div>
        <Badge variant="blue">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Deterministic Shortlist + AI Explanations
        </Badge>
        <h2 className="mt-2 font-heading text-2xl font-bold text-slate-900">
          Smart College Shortlist Finder
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Based on the verified data we have — no guarantees of admission.
        </p>
      </div>

      <form onSubmit={handleRecommend} className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="rec-stream"
            className="block text-xs font-semibold text-slate-700"
          >
            Class 12 Stream
          </label>
          <select
            id="rec-stream"
            value={stream}
            onChange={(e) => setStream(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="PCM">Science (PCM)</option>
            <option value="PCB">Science (PCB)</option>
            <option value="PCMB">Science (PCMB)</option>
            <option value="Commerce">Commerce</option>
            <option value="Arts">Arts / Humanities</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rec-percent"
            className="block text-xs font-semibold text-slate-700"
          >
            Class 12 Percentage (%)
          </label>
          <input
            id="rec-percent"
            type="number"
            min={35}
            max={100}
            value={percentage12th}
            onChange={(e) => setPercentage12th(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="rec-budget"
            className="block text-xs font-semibold text-slate-700"
          >
            Max Annual Tuition Budget
          </label>
          <select
            id="rec-budget"
            value={budgetMaxINR}
            onChange={(e) => setBudgetMaxINR(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="150000">Under ₹1.5 Lakh / yr</option>
            <option value="300000">Under ₹3 Lakh / yr</option>
            <option value="500000">Under ₹5 Lakh / yr</option>
            <option value="1000000">Under ₹10 Lakh / yr</option>
            <option value="">Any Budget</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rec-domain"
            className="block text-xs font-semibold text-slate-700"
          >
            Domain (Optional)
          </label>
          <select
            id="rec-domain"
            value={domainSlug}
            onChange={(e) => setDomainSlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Compatible Domains</option>
            <option value="engineering">Engineering</option>
            <option value="medical">Medical</option>
            <option value="management">Management / BBA</option>
            <option value="law">Law</option>
            <option value="design">Design</option>
            <option value="commerce">Commerce</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rec-state"
            className="block text-xs font-semibold text-slate-700"
          >
            Preferred State (Optional)
          </label>
          <input
            id="rec-state"
            type="text"
            value={preferredState}
            onChange={(e) => setPreferredState(e.target.value)}
            placeholder="e.g., Karnataka, Maharashtra"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="rec-exam"
            className="block text-xs font-semibold text-slate-700"
          >
            Entrance Exam (Optional)
          </label>
          <input
            id="rec-exam"
            type="text"
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            placeholder="e.g., JEE Main, NEET, CUET"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-3 flex flex-wrap items-center gap-3 pt-1">
          <Button type="submit" variant="accent" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Matching Colleges...
              </>
            ) : (
              "Get Verified Shortlist"
            )}
          </Button>
          <Link
            href="/counselling?sourcePage=/recommender"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue-800 hover:underline"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            Prefer human 1-on-1 counselling?
          </Link>
        </div>
      </form>

      {message ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          {message}
        </div>
      ) : null}

      {results && results.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((item) => (
            <div
              key={item.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="blue" className="capitalize">
                    {item.ownership.replace("_", " ")}
                  </Badge>
                  <span className="text-xs font-semibold text-slate-700">
                    {item.feeRange}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-base font-bold text-slate-900">
                  {item.name}
                </h3>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-brand-orange-600" aria-hidden="true" />
                  {item.city}, {item.state}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                  {item.reason}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                <Link
                  href={`/colleges/${item.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue-800 hover:underline"
                >
                  View Details
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/counselling?sourcePage=/recommender&college=${encodeURIComponent(
                    item.slug
                  )}`}
                  className="text-xs font-semibold text-brand-orange-700 hover:underline"
                >
                  Ask Counsellor
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
