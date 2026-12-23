"use client";

import type {
  CollegeCourseOffering,
  CollegeCutoff,
  FAQItem,
  PlacementStat,
} from "@/types";
import type { ContentCollectionName } from "@/lib/admin/revalidate";
import {
  CourseOfferingsEditor,
  CutoffsEditor,
  FaqsEditor,
  PlacementsEditor,
} from "@/components/admin/CollegeNestedEditors";

function splitCsv(val: string): string[] {
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function joinCsv(val: unknown): string {
  return Array.isArray(val) ? val.map(String).join(", ") : "";
}

function strVal(val: unknown): string {
  return val === null || val === undefined ? "" : String(val);
}

function numVal(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

interface EntityFormFieldsProps {
  collection: ContentCollectionName;
  draft: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}

export function EntityFormFields({
  collection,
  draft,
  onChange,
}: EntityFormFieldsProps) {
  const setField = (key: string, value: unknown) => {
    onChange({ ...draft, [key]: value });
  };

  const setNested = (parent: string, key: string, value: unknown) => {
    const prev =
      (draft[parent] as Record<string, unknown> | undefined) ?? {};
    onChange({ ...draft, [parent]: { ...prev, [key]: value } });
  };

  const statusSelect = (
    <div>
      <label className="block text-xs font-semibold text-slate-700">
        Workflow Status
      </label>
      <select
        value={strVal(draft.status || "draft")}
        onChange={(e) => setField("status", e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
      >
        <option value="draft">Draft</option>
        <option value="pending_review">Pending Review</option>
        <option value="published">Published</option>
      </select>
    </div>
  );

  if (collection === "colleges") {
    const loc = (draft.location as Record<string, unknown> | undefined) ?? {};
    const seo = (draft.seo as Record<string, unknown> | undefined) ?? {};
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              College Name *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.name)}
              onChange={(e) => setField("name", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Short Name *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.shortName)}
              onChange={(e) => setField("shortName", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Slug *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.slug)}
              onChange={(e) => setField("slug", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
            />
          </div>
          {statusSelect}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Tagline *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.tagline)}
              onChange={(e) => setField("tagline", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Overview
            </label>
            <textarea
              rows={3}
              value={strVal(draft.overview)}
              onChange={(e) => setField("overview", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Ownership
            </label>
            <select
              value={strVal(draft.ownership || "private")}
              onChange={(e) => setField("ownership", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="government">Government</option>
              <option value="private">Private</option>
              <option value="deemed">Deemed</option>
              <option value="public_private">Public-Private (PPP)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Established Year
            </label>
            <input
              type="number"
              value={numVal(draft.establishedYear, 2000)}
              onChange={(e) =>
                setField("establishedYear", Number(e.target.value) || 2000)
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              City *
            </label>
            <input
              type="text"
              required
              value={strVal(loc.city)}
              onChange={(e) => setNested("location", "city", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              State *
            </label>
            <input
              type="text"
              required
              value={strVal(loc.state)}
              onChange={(e) => setNested("location", "state", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Address
            </label>
            <input
              type="text"
              value={strVal(loc.address)}
              onChange={(e) => setNested("location", "address", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              NIRF Rank (blank if none)
            </label>
            <input
              type="number"
              value={draft.nirfRank === null || draft.nirfRank === undefined ? "" : String(draft.nirfRank)}
              onChange={(e) =>
                setField(
                  "nirfRank",
                  e.target.value ? Number(e.target.value) : null
                )
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Accreditation (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.accreditation)}
              onChange={(e) =>
                setField("accreditation", splitCsv(e.target.value))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Domain IDs (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.domainIds)}
              onChange={(e) => setField("domainIds", splitCsv(e.target.value))}
              placeholder="dom-engineering, dom-management"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Exam IDs (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.examIds)}
              onChange={(e) => setField("examIds", splitCsv(e.target.value))}
              placeholder="exam-jee-main, exam-cuet-ug"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Min Annual Fee INR (auto-recomputed from courses)
            </label>
            <input
              type="number"
              value={numVal(draft.minAnnualFeeINR)}
              onChange={(e) =>
                setField("minAnnualFeeINR", Number(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Max Annual Fee INR (auto-recomputed from courses)
            </label>
            <input
              type="number"
              value={numVal(draft.maxAnnualFeeINR)}
              onChange={(e) =>
                setField("maxAnnualFeeINR", Number(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Highlights (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.highlights)}
              onChange={(e) => setField("highlights", splitCsv(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Eligibility Summary
            </label>
            <input
              type="text"
              value={strVal(draft.eligibilitySummary)}
              onChange={(e) => setField("eligibilitySummary", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Admission Process Steps (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.admissionProcess)}
              onChange={(e) =>
                setField("admissionProcess", splitCsv(e.target.value))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              SEO Title
            </label>
            <input
              type="text"
              value={strVal(seo.title)}
              onChange={(e) => setNested("seo", "title", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              SEO Description
            </label>
            <input
              type="text"
              value={strVal(seo.description)}
              onChange={(e) => setNested("seo", "description", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-5 sm:col-span-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(draft.featured)}
                onChange={(e) => setField("featured", e.target.checked)}
              />
              Featured on Home
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(draft.verified)}
                onChange={(e) => setField("verified", e.target.checked)}
              />
              Verified Official Data
            </label>
          </div>
        </div>

        <CourseOfferingsEditor
          offerings={(draft.courseOfferings as CollegeCourseOffering[]) ?? []}
          onChange={(next) => setField("courseOfferings", next)}
        />

        <CutoffsEditor
          cutoffs={(draft.cutoffs as CollegeCutoff[]) ?? []}
          onChange={(next) => setField("cutoffs", next)}
        />

        <PlacementsEditor
          placements={(draft.placements as PlacementStat[]) ?? []}
          onChange={(next) => setField("placements", next)}
        />

        <FaqsEditor
          faqs={(draft.faqs as FAQItem[]) ?? []}
          onChange={(next) => setField("faqs", next)}
        />
      </div>
    );
  }

  if (collection === "courses") {
    const salary =
      (draft.salaryRange as Record<string, unknown> | undefined) ?? {};
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Course Name *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.name)}
              onChange={(e) => setField("name", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Short Name *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.shortName)}
              onChange={(e) => setField("shortName", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Slug *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.slug)}
              onChange={(e) => setField("slug", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
            />
          </div>
          {statusSelect}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Domain ID *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.domainId)}
              onChange={(e) => setField("domainId", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Domain Slug *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.domainSlug)}
              onChange={(e) => setField("domainSlug", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Degree Level
            </label>
            <select
              value={strVal(draft.degreeLevel || "UG")}
              onChange={(e) => setField("degreeLevel", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="UG">UG</option>
              <option value="Diploma">Diploma</option>
              <option value="Integrated">Integrated</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Duration *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.duration)}
              onChange={(e) => setField("duration", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Salary Min (LPA)
            </label>
            <input
              type="number"
              step="0.5"
              value={numVal(salary.minLPA)}
              onChange={(e) =>
                setNested("salaryRange", "minLPA", Number(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Salary Max (LPA)
            </label>
            <input
              type="number"
              step="0.5"
              value={numVal(salary.maxLPA)}
              onChange={(e) =>
                setNested("salaryRange", "maxLPA", Number(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Eligibility *
            </label>
            <input
              type="text"
              required
              value={strVal(draft.eligibility)}
              onChange={(e) => setField("eligibility", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Overview
            </label>
            <textarea
              rows={3}
              value={strVal(draft.overview)}
              onChange={(e) => setField("overview", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.subjects)}
              onChange={(e) => setField("subjects", splitCsv(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Careers (comma-separated)
            </label>
            <input
              type="text"
              value={joinCsv(draft.careers)}
              onChange={(e) => setField("careers", splitCsv(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <FaqsEditor
          faqs={(draft.faqs as FAQItem[]) ?? []}
          onChange={(next) => setField("faqs", next)}
        />
      </div>
    );
  }

  if (collection === "domains") {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Domain Name *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.name)}
            onChange={(e) => setField("name", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Slug *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.slug)}
            onChange={(e) => setField("slug", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
          />
        </div>
        {statusSelect}
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Display Order
          </label>
          <input
            type="number"
            value={numVal(draft.displayOrder, 10)}
            onChange={(e) =>
              setField("displayOrder", Number(e.target.value) || 10)
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Tagline *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.tagline)}
            onChange={(e) => setField("tagline", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Description
          </label>
          <textarea
            rows={3}
            value={strVal(draft.description)}
            onChange={(e) => setField("description", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Eligible Streams (comma-separated)
          </label>
          <input
            type="text"
            value={joinCsv(draft.popularStreams)}
            onChange={(e) =>
              setField("popularStreams", splitCsv(e.target.value))
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(e) => setField("featured", e.target.checked)}
            />
            Featured on Home
          </label>
        </div>
      </div>
    );
  }

  if (collection === "exams") {
    const dates =
      (draft.importantDates as Record<string, unknown> | undefined) ?? {};
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Exam Short Name *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.name)}
            onChange={(e) => setField("name", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Slug *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.slug)}
            onChange={(e) => setField("slug", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Full Official Name *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.fullName)}
            onChange={(e) => setField("fullName", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Conducting Body *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.conductingBody)}
            onChange={(e) => setField("conductingBody", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        {statusSelect}
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Level
          </label>
          <select
            value={strVal(draft.level || "National")}
            onChange={(e) => setField("level", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="National">National</option>
            <option value="State">State</option>
            <option value="University">University</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Exam Mode
          </label>
          <select
            value={strVal(draft.mode || "Online (CBT)")}
            onChange={(e) => setField("mode", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="Online (CBT)">Online (CBT)</option>
            <option value="Offline (Pen & Paper)">Offline (Pen &amp; Paper)</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Official Website URL *
          </label>
          <input
            type="url"
            required
            value={strVal(draft.officialWebsite)}
            onChange={(e) => setField("officialWebsite", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Registration Start
          </label>
          <input
            type="text"
            value={strVal(dates.registrationStart)}
            onChange={(e) =>
              setNested("importantDates", "registrationStart", e.target.value)
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Exam Date Window
          </label>
          <input
            type="text"
            value={strVal(dates.examDate)}
            onChange={(e) =>
              setNested("importantDates", "examDate", e.target.value)
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Eligibility *
          </label>
          <input
            type="text"
            required
            value={strVal(draft.eligibility)}
            onChange={(e) => setField("eligibility", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Description
          </label>
          <textarea
            rows={2}
            value={strVal(draft.description)}
            onChange={(e) => setField("description", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>
    );
  }

  // blogPosts
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="block text-xs font-semibold text-slate-700">
          Article Title *
        </label>
        <input
          type="text"
          required
          value={strVal(draft.title)}
          onChange={(e) => setField("title", e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Slug *
        </label>
        <input
          type="text"
          required
          value={strVal(draft.slug)}
          onChange={(e) => setField("slug", e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
        />
      </div>
      {statusSelect}
      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Category *
        </label>
        <input
          type="text"
          required
          value={strVal(draft.category)}
          onChange={(e) => setField("category", e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Read Time (minutes)
        </label>
        <input
          type="number"
          value={numVal(draft.readTimeMinutes, 5)}
          onChange={(e) =>
            setField("readTimeMinutes", Number(e.target.value) || 5)
          }
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs font-semibold text-slate-700">
          Excerpt *
        </label>
        <input
          type="text"
          required
          value={strVal(draft.excerpt)}
          onChange={(e) => setField("excerpt", e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs font-semibold text-slate-700">
          Article Content *
        </label>
        <textarea
          rows={6}
          required
          value={strVal(draft.content)}
          onChange={(e) => setField("content", e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs font-semibold text-slate-700">
          Tags (comma-separated)
        </label>
        <input
          type="text"
          value={joinCsv(draft.tags)}
          onChange={(e) => setField("tags", splitCsv(e.target.value))}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
    </div>
  );
}
