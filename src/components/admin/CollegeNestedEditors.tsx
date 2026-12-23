"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  CollegeCourseOffering,
  CollegeCutoff,
  FAQItem,
  PlacementStat,
} from "@/types";
import { Button } from "@/components/ui/Button";

export function FaqsEditor({
  faqs,
  onChange,
}: {
  faqs: FAQItem[];
  onChange: (next: FAQItem[]) => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          FAQs ({faqs.length})
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange([...faqs, { question: "", answer: "" }])}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add FAQ
        </Button>
      </div>

      {faqs.length === 0 ? (
        <p className="text-xs text-slate-500">No FAQs added yet.</p>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-slate-200 bg-white p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  FAQ #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(faqs.filter((_, i) => i !== idx))}
                  className="cursor-pointer rounded p-1 text-rose-700 hover:bg-rose-50"
                  aria-label={`Remove FAQ ${idx + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                value={faq.question}
                onChange={(e) =>
                  onChange(
                    faqs.map((item, i) =>
                      i === idx ? { ...item, question: e.target.value } : item
                    )
                  )
                }
                placeholder="Question"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) =>
                  onChange(
                    faqs.map((item, i) =>
                      i === idx ? { ...item, answer: e.target.value } : item
                    )
                  )
                }
                placeholder="Answer"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CourseOfferingsEditor({
  offerings,
  onChange,
}: {
  offerings: CollegeCourseOffering[];
  onChange: (next: CollegeCourseOffering[]) => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Course Offerings &amp; Fees ({offerings.length})
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            onChange([
              ...offerings,
              {
                courseId: "",
                courseName: "",
                courseSlug: "",
                annualFeeINR: 0,
                totalFeeINR: 0,
                seats: 60,
                duration: "4 Years",
                eligibility: "Class 12 passed",
              },
            ])
          }
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Course Row
        </Button>
      </div>

      {offerings.length === 0 ? (
        <p className="text-xs text-slate-500">
          No course offerings yet. Annual fee bands will auto-recompute when
          rows are added.
        </p>
      ) : (
        <div className="space-y-3">
          {offerings.map((row, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-3"
            >
              <input
                type="text"
                value={row.courseId}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx ? { ...o, courseId: e.target.value } : o
                    )
                  )
                }
                placeholder="Course ID (e.g. crs-btech-cse)"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.courseName}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx ? { ...o, courseName: e.target.value } : o
                    )
                  )
                }
                placeholder="Course Name"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={row.courseSlug}
                  onChange={(e) =>
                    onChange(
                      offerings.map((o, i) =>
                        i === idx ? { ...o, courseSlug: e.target.value } : o
                      )
                    )
                  }
                  placeholder="Course Slug"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange(offerings.filter((_, i) => i !== idx))
                  }
                  aria-label={`Remove course row ${idx + 1}`}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="number"
                value={row.annualFeeINR}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx
                        ? { ...o, annualFeeINR: Number(e.target.value) || 0 }
                        : o
                    )
                  )
                }
                placeholder="Annual Fee (INR)"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                value={row.totalFeeINR}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx
                        ? { ...o, totalFeeINR: Number(e.target.value) || 0 }
                        : o
                    )
                  )
                }
                placeholder="Total Fee (INR)"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.duration}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx ? { ...o, duration: e.target.value } : o
                    )
                  )
                }
                placeholder="Duration (e.g. 4 Years)"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.eligibility}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx ? { ...o, eligibility: e.target.value } : o
                    )
                  )
                }
                placeholder="Eligibility"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-2"
              />
              <input
                type="number"
                value={row.seats ?? 0}
                onChange={(e) =>
                  onChange(
                    offerings.map((o, i) =>
                      i === idx
                        ? { ...o, seats: Number(e.target.value) || 0 }
                        : o
                    )
                  )
                }
                placeholder="Seats"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CutoffsEditor({
  cutoffs,
  onChange,
}: {
  cutoffs: CollegeCutoff[];
  onChange: (next: CollegeCutoff[]) => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Entrance Cutoffs ({cutoffs.length})
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            onChange([
              ...cutoffs,
              {
                examName: "",
                year: 2025,
                category: "General",
                scoreOrRank: "",
                courseName: "",
              },
            ])
          }
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Cutoff Row
        </Button>
      </div>

      {cutoffs.length === 0 ? (
        <p className="text-xs text-slate-500">No cutoffs added yet.</p>
      ) : (
        <div className="space-y-2.5">
          {cutoffs.map((row, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-5"
            >
              <input
                type="text"
                value={row.examName}
                onChange={(e) =>
                  onChange(
                    cutoffs.map((c, i) =>
                      i === idx ? { ...c, examName: e.target.value } : c
                    )
                  )
                }
                placeholder="Exam (e.g. JEE Main)"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                value={row.year}
                onChange={(e) =>
                  onChange(
                    cutoffs.map((c, i) =>
                      i === idx ? { ...c, year: Number(e.target.value) || 2025 } : c
                    )
                  )
                }
                placeholder="Year"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.category}
                onChange={(e) =>
                  onChange(
                    cutoffs.map((c, i) =>
                      i === idx ? { ...c, category: e.target.value } : c
                    )
                  )
                }
                placeholder="Category"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.scoreOrRank}
                onChange={(e) =>
                  onChange(
                    cutoffs.map((c, i) =>
                      i === idx ? { ...c, scoreOrRank: e.target.value } : c
                    )
                  )
                }
                placeholder="Rank / Score"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={row.courseName ?? ""}
                  onChange={(e) =>
                    onChange(
                      cutoffs.map((c, i) =>
                        i === idx ? { ...c, courseName: e.target.value } : c
                      )
                    )
                  }
                  placeholder="Course"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => onChange(cutoffs.filter((_, i) => i !== idx))}
                  aria-label={`Remove cutoff row ${idx + 1}`}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PlacementsEditor({
  placements,
  onChange,
}: {
  placements: PlacementStat[];
  onChange: (next: PlacementStat[]) => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Year-Wise Placements ({placements.length})
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            onChange([
              ...placements,
              {
                year: 2025,
                averagePackageLPA: 0,
                highestPackageLPA: 0,
                medianPackageLPA: 0,
                placementRatePercent: 0,
                topRecruiters: [],
              },
            ])
          }
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Placement Year
        </Button>
      </div>

      {placements.length === 0 ? (
        <p className="text-xs text-slate-500">No placement cycles added yet.</p>
      ) : (
        <div className="space-y-3">
          {placements.map((stat, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-3"
            >
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  Year
                </label>
                <input
                  type="number"
                  value={stat.year}
                  onChange={(e) =>
                    onChange(
                      placements.map((p, i) =>
                        i === idx
                          ? { ...p, year: Number(e.target.value) || 2025 }
                          : p
                      )
                    )
                  }
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  Average (LPA)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={stat.averagePackageLPA}
                  onChange={(e) =>
                    onChange(
                      placements.map((p, i) =>
                        i === idx
                          ? {
                              ...p,
                              averagePackageLPA: Number(e.target.value) || 0,
                            }
                          : p
                      )
                    )
                  }
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex items-end gap-1.5">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-slate-500">
                    Highest (LPA)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={stat.highestPackageLPA}
                    onChange={(e) =>
                      onChange(
                        placements.map((p, i) =>
                          i === idx
                            ? {
                                ...p,
                                highestPackageLPA: Number(e.target.value) || 0,
                              }
                            : p
                        )
                      )
                    }
                    className="mt-0.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange(placements.filter((_, i) => i !== idx))
                  }
                  aria-label={`Remove placement year ${idx + 1}`}
                  className="cursor-pointer rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  Median (LPA)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={stat.medianPackageLPA ?? 0}
                  onChange={(e) =>
                    onChange(
                      placements.map((p, i) =>
                        i === idx
                          ? {
                              ...p,
                              medianPackageLPA: Number(e.target.value) || 0,
                            }
                          : p
                      )
                    )
                  }
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  Placement %
                </label>
                <input
                  type="number"
                  value={stat.placementRatePercent ?? 0}
                  onChange={(e) =>
                    onChange(
                      placements.map((p, i) =>
                        i === idx
                          ? {
                              ...p,
                              placementRatePercent:
                                Number(e.target.value) || 0,
                            }
                          : p
                      )
                    )
                  }
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  Top Recruiters (comma-separated)
                </label>
                <input
                  type="text"
                  value={stat.topRecruiters.join(", ")}
                  onChange={(e) =>
                    onChange(
                      placements.map((p, i) =>
                        i === idx
                          ? {
                              ...p,
                              topRecruiters: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : p
                      )
                    )
                  }
                  placeholder="Google, TCS, Deloitte"
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
