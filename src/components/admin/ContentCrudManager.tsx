"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ContentStatus } from "@/types";
import type { ContentCollectionName } from "@/lib/admin/revalidate";
import { ContentStatusBadge } from "@/components/admin/ContentStatusBadge";
import { EntityFormFields } from "@/components/admin/EntityFormFields";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export interface CrudRecord {
  id: string;
  slug?: string;
  name?: string;
  title?: string;
  status: ContentStatus;
  isSample?: boolean;
  updatedAt?: string;
  lastUpdatedAt?: string;
  [key: string]: unknown;
}

interface ContentCrudManagerProps {
  collection: ContentCollectionName;
  entityLabel: string;
  initialItems: CrudRecord[];
  onOpenAiDraft?: (item: CrudRecord) => void;
}

const defaultTemplates: Record<ContentCollectionName, Record<string, unknown>> = {
  colleges: {
    slug: "",
    name: "",
    shortName: "",
    tagline: "",
    overview: "",
    highlights: [],
    ownership: "private",
    establishedYear: 2005,
    accreditation: ["NAAC A", "UGC"],
    nirfRank: null,
    location: { city: "", state: "", address: "" },
    domainIds: [],
    courseIds: [],
    courseOfferings: [],
    minAnnualFeeINR: 0,
    maxAnnualFeeINR: 0,
    examIds: [],
    examNames: [],
    eligibilitySummary: "Class 12 passed from a recognized board",
    admissionProcess: ["Apply online", "Submit scores", "Counselling round"],
    cutoffs: [],
    placements: [],
    thumbnailUrl: "/images/campus-placeholder.svg",
    gallery: [],
    faqs: [],
    featured: false,
    verified: false,
    status: "draft",
    seo: { title: "", description: "" },
  },
  courses: {
    slug: "",
    name: "",
    shortName: "",
    domainId: "dom-engineering",
    domainSlug: "engineering",
    degreeLevel: "UG",
    duration: "4 Years",
    overview: "",
    eligibility: "Class 12 passed",
    subjects: [],
    careers: [],
    salaryRange: { minLPA: 4, maxLPA: 12, currency: "INR" },
    acceptedExamIds: [],
    faqs: [],
    status: "draft",
    seo: { title: "", description: "" },
  },
  domains: {
    slug: "",
    name: "",
    tagline: "",
    description: "",
    icon: "book",
    popularStreams: ["PCM", "Commerce"],
    featured: false,
    displayOrder: 10,
    status: "draft",
    seo: { title: "", description: "" },
  },
  exams: {
    slug: "",
    name: "",
    fullName: "",
    conductingBody: "",
    domainIds: [],
    level: "National",
    mode: "Online (CBT)",
    eligibility: "Class 12 passed or appearing",
    importantDates: {
      registrationStart: "",
      registrationEnd: "",
      examDate: "",
      resultDate: "",
    },
    officialWebsite: "https://nta.ac.in",
    description: "",
    status: "draft",
  },
  blogPosts: {
    slug: "",
    title: "",
    excerpt: "",
    content: "",
    coverImageUrl: "/images/campus-placeholder.svg",
    category: "Admission Strategy",
    tags: [],
    domainIds: [],
    authorName: "Campus Guide Editorial Team",
    readTimeMinutes: 5,
    status: "draft",
    seo: { title: "", description: "" },
  },
};

export function ContentCrudManager({
  collection,
  entityLabel,
  initialItems,
  onOpenAiDraft,
}: ContentCrudManagerProps) {
  const [items, setItems] = useState<CrudRecord[]>(initialItems);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editingItem, setEditingItem] = useState<CrudRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [draftForm, setDraftForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (q) {
        const label =
          `${item.name ?? ""} ${item.title ?? ""} ${item.slug ?? ""}`.toLowerCase();
        if (!label.includes(q)) return false;
      }
      return true;
    });
  }, [items, query, statusFilter]);

  const openCreate = () => {
    setIsCreating(true);
    setEditingItem(null);
    setErrorMsg(null);
    setDraftForm(structuredClone(defaultTemplates[collection]));
  };

  const openEdit = (item: CrudRecord) => {
    setIsCreating(false);
    setEditingItem(item);
    setErrorMsg(null);
    setDraftForm(structuredClone(item));
  };

  const closeModal = () => {
    setIsCreating(false);
    setEditingItem(null);
    setErrorMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);

    try {
      const url = isCreating
        ? `/api/admin/content/${collection}`
        : `/api/admin/content/${collection}/${editingItem?.id}`;
      const method = isCreating ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftForm),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        item?: CrudRecord;
        error?: string;
        issues?: { path: string; message: string }[];
      };

      if (!res.ok || !data.ok || !data.item) {
        const issueStr = data.issues
          ?.map((i) => `${i.path}: ${i.message}`)
          .join(" | ");
        setErrorMsg(issueStr || data.error || "Save failed.");
        return;
      }

      if (isCreating) {
        setItems((prev) => [data.item!, ...prev]);
      } else {
        setItems((prev) =>
          prev.map((it) => (it.id === data.item!.id ? data.item! : it))
        );
      }
      closeModal();
    } catch {
      setErrorMsg("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    item: CrudRecord,
    nextStatus: ContentStatus
  ) => {
    const res = await fetch(`/api/admin/content/${collection}/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = (await res.json()) as { ok?: boolean; item?: CrudRecord };
    if (res.ok && data.ok && data.item) {
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? data.item! : it))
      );
    }
  };

  const handleDelete = async (item: CrudRecord) => {
    if (
      !window.confirm(`Delete '${item.name || item.title || item.slug}'?`)
    ) {
      return;
    }
    const res = await fetch(`/api/admin/content/${collection}/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== item.id));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${entityLabel.toLowerCase()}...`}
              className="w-full text-sm focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pending_review">Pending Review</option>
            <option value="published">Published</option>
          </select>
        </div>

        <Button variant="accent" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New {entityLabel}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="p-3.5">Title / Name</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5">Workflow Status</th>
              <th className="p-3.5">Quick Workflow</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  No {entityLabel.toLowerCase()} records found in Firestore.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td className="p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {item.name || item.title || item.id}
                      </span>
                      {item.isSample ? (
                        <Badge variant="sample">Sample</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="p-3.5 font-mono text-xs text-slate-600">
                    {item.slug || "—"}
                  </td>
                  <td className="p-3.5">
                    <ContentStatusBadge status={item.status} />
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {item.status !== "pending_review" ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item, "pending_review")
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          <Send className="h-3 w-3" aria-hidden="true" />
                          Review
                        </button>
                      ) : null}
                      {item.status !== "published" ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item, "published")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item, "draft")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Unpublish
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {onOpenAiDraft ? (
                        <button
                          type="button"
                          onClick={() => onOpenAiDraft(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-brand-blue-200 bg-brand-blue-50 px-2.5 py-1.5 text-xs font-semibold text-brand-blue-800 hover:bg-brand-blue-100"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          AI Draft
                        </button>
                      ) : null}
                      <button
                        type="button"
                        aria-label={`Edit ${item.name || item.title}`}
                        onClick={() => openEdit(item)}
                        className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.name || item.title}`}
                        onClick={() => handleDelete(item)}
                        className="cursor-pointer rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Structured Create / Edit Modal */}
      {isCreating || editingItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${isCreating ? "Create" : "Edit"} ${entityLabel}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-slate-900">
                {isCreating ? `Create ${entityLabel}` : `Edit ${entityLabel}`}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto p-6">
                <EntityFormFields
                  collection={collection}
                  draft={draftForm}
                  onChange={setDraftForm}
                />
              </div>

              {errorMsg ? (
                <div className="mx-6 mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900">
                  {errorMsg}
                </div>
              ) : null}

              <div className="flex justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-4">
                <Button variant="outline" size="sm" onClick={closeModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Saving...
                    </>
                  ) : (
                    "Save & Revalidate"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
