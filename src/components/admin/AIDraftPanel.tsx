"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import type { AIDraftPayload, FAQItem } from "@/types";
import type { CrudRecord } from "@/components/admin/ContentCrudManager";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ExtendedAiDraft extends AIDraftPayload {
  flaggedNumbers?: string[];
  label?: string;
}

interface AIDraftPanelProps {
  entityType: "colleges" | "courses";
  record: CrudRecord;
  onClose: () => void;
  onRecordUpdated: (updated: CrudRecord) => void;
}

export function AIDraftPanel({
  entityType,
  record,
  onClose,
  onRecordUpdated,
}: AIDraftPanelProps) {
  const existingDraft =
    (record.aiDraft as ExtendedAiDraft | undefined) ?? undefined;

  const [generating, setGenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [summary, setSummary] = useState(existingDraft?.summary ?? "");
  const [overview, setOverview] = useState(existingDraft?.overview ?? "");
  const [faqs, setFaqs] = useState<FAQItem[]>(existingDraft?.faqs ?? []);
  const [flaggedNumbers, setFlaggedNumbers] = useState<string[]>(
    existingDraft?.flaggedNumbers ?? []
  );

  const liveOverview = String(record.overview ?? "");
  const liveTagline = String(record.tagline ?? "");
  const liveFaqs = (record.faqs as FAQItem[] | undefined) ?? [];

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType, entityId: record.id }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        aiDraft?: ExtendedAiDraft;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.aiDraft) {
        setError(data.error || "Unable to generate AI draft.");
        return;
      }

      setSummary(data.aiDraft.summary ?? "");
      setOverview(data.aiDraft.overview ?? "");
      setFaqs(data.aiDraft.faqs ?? []);
      setFlaggedNumbers(data.aiDraft.flaggedNumbers ?? []);
      setStatusMessage(
        "AI draft saved to `aiDraft` only. Review side-by-side before approving."
      );
      onRecordUpdated({ ...record, aiDraft: data.aiDraft });
    } catch {
      setError("Network error while generating AI draft.");
    } finally {
      setGenerating(false);
    }
  };

  const handleApproveToMain = async () => {
    if (!overview.trim()) {
      setError("Generate or enter an overview before approving.");
      return;
    }
    setApproving(true);
    setError(null);
    setStatusMessage(null);
    try {
      const payload: Record<string, unknown> = {
        overview,
        faqs,
        status: "pending_review", // Never auto-publishes
      };
      if (entityType === "colleges" && summary.trim()) {
        payload.tagline = summary.trim().slice(0, 300);
      }

      const res = await fetch(
        `/api/admin/content/${entityType}/${record.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        item?: CrudRecord;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        setError(data.error || "Failed to move draft to main fields.");
        return;
      }
      onRecordUpdated(data.item);
      setStatusMessage(
        "Approved! Draft moved to main fields and status set to 'Pending Review' (manual publish still required)."
      );
    } catch {
      setError("Network error while approving draft.");
    } finally {
      setApproving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Draft Review Panel"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-brand-orange-600" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-slate-900">
              AI Draft Studio — {record.name || record.slug}
            </h2>
            <Badge variant="amber">AI-generated, needs review</Badge>
          </div>
          <button
            type="button"
            aria-label="Close AI Draft panel"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-blue-100 bg-brand-blue-50 p-4">
            <p className="text-xs leading-relaxed text-brand-blue-950 sm:text-sm">
              Generates a grounded summary, overview, and FAQs strictly from
              your structured fields. Drafts are saved separately and{" "}
              <strong>never auto-publish</strong>.
            </p>
            <Button
              variant="primary"
              size="sm"
              disabled={generating}
              onClick={handleGenerate}
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {overview ? "Regenerate AI Draft" : "Generate AI Draft"}
                </>
              )}
            </Button>
          </div>

          {flaggedNumbers.length > 0 ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <strong>Unverified Numbers Flagged:</strong> The draft contains
                numbers not found in your structured source fields:{" "}
                <span className="font-mono font-bold">
                  {flaggedNumbers.join(", ")}
                </span>
                . Edit or remove them before approving.
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900">
              {error}
            </div>
          ) : null}

          {statusMessage ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
              {statusMessage}
            </div>
          ) : null}

          {/* Side-by-Side Comparison */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left: Current Live Fields */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-bold text-slate-900">
                  Current Main Fields
                </h3>
                <Badge variant="neutral">Status: {record.status}</Badge>
              </div>
              {entityType === "colleges" ? (
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Current Tagline
                  </p>
                  <p className="mt-1 text-xs text-slate-800">
                    {liveTagline || "—"}
                  </p>
                </div>
              ) : null}
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Current Overview
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-800">
                  {liveOverview || "No overview yet."}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Current FAQs ({liveFaqs.length})
                </p>
                <ul className="mt-1 space-y-2 text-xs text-slate-700">
                  {liveFaqs.map((f, idx) => (
                    <li key={idx} className="rounded-lg bg-white p-2.5 border border-slate-200">
                      <p className="font-semibold">{f.question}</p>
                      <p className="mt-1 text-slate-600">{f.answer}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right: Editable AI Draft */}
            <div className="space-y-4 rounded-2xl border border-brand-orange-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-bold text-slate-900">
                  Editable AI Draft
                </h3>
                <Badge variant="amber">AI-generated, needs review</Badge>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Draft Summary
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Draft Overview
                </label>
                <textarea
                  rows={6}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Draft FAQs ({faqs.length})
                </p>
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs(
                          faqs.map((f, i) =>
                            i === idx ? { ...f, question: e.target.value } : f
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        setFaqs(
                          faqs.map((f, i) =>
                            i === idx ? { ...f, answer: e.target.value } : f
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="accent"
            size="sm"
            disabled={approving || !overview.trim()}
            onClick={handleApproveToMain}
          >
            {approving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Approving...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Approve &amp; Move to Main (Pending Review)
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
