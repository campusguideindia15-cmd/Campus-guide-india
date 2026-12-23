"use client";

import { useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface CollegeFilterValues {
  query: string;
  domain: string;
  course: string;
  state: string;
  ownership: string;
  feeMax: string;
  exam: string;
}

export interface FilterOption {
  label: string;
  value: string;
}

interface FilterPanelProps {
  values: CollegeFilterValues;
  onChange: (next: CollegeFilterValues) => void;
  onReset: () => void;
  domains: FilterOption[];
  courses: FilterOption[];
  states: FilterOption[];
  exams: FilterOption[];
  totalResults?: number;
}

const ownershipOptions: FilterOption[] = [
  { label: "All Types", value: "" },
  { label: "Government", value: "government" },
  { label: "Private", value: "private" },
  { label: "Deemed University", value: "deemed" },
  { label: "PPP / Joint", value: "public_private" },
];

const feeOptions: FilterOption[] = [
  { label: "Any Annual Fee", value: "" },
  { label: "Under ₹1.5 Lakh / yr", value: "150000" },
  { label: "Under ₹3 Lakh / yr", value: "300000" },
  { label: "Under ₹5 Lakh / yr", value: "500000" },
  { label: "Under ₹10 Lakh / yr", value: "1000000" },
];

export function FilterPanel({
  values,
  onChange,
  onReset,
  domains,
  courses,
  states,
  exams,
  totalResults,
}: FilterPanelProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const update = (key: keyof CollegeFilterValues, val: string) => {
    onChange({ ...values, [key]: val });
  };

  const activeCount = Object.values(values).filter(Boolean).length;

  const fieldsBody = (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="filter-search"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Search College / City
        </label>
        <input
          id="filter-search"
          type="search"
          value={values.query}
          onChange={(e) => update("query", e.target.value)}
          placeholder="e.g., Bengaluru, NIT, CSE..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-blue-700"
        />
      </div>

      <div>
        <label
          htmlFor="filter-domain"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Domain
        </label>
        <select
          id="filter-domain"
          value={values.domain}
          onChange={(e) => update("domain", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="">All Domains</option>
          {domains.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-course"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Course
        </label>
        <select
          id="filter-course"
          value={values.course}
          onChange={(e) => update("course", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-state"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          State / Region
        </label>
        <select
          id="filter-state"
          value={values.state}
          onChange={(e) => update("state", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-ownership"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Ownership
        </label>
        <select
          id="filter-ownership"
          value={values.ownership}
          onChange={(e) => update("ownership", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          {ownershipOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-fee"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Max Annual Fee
        </label>
        <select
          id="filter-fee"
          value={values.feeMax}
          onChange={(e) => update("feeMax", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          {feeOptions.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-exam"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Entrance Exam
        </label>
        <select
          id="filter-exam"
          value={values.exam}
          onChange={(e) => update("exam", e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="">Any Entrance Exam</option>
          {exams.map((ex) => (
            <option key={ex.value} value={ex.value}>
              {ex.label}
            </option>
          ))}
        </select>
      </div>

      {activeCount > 0 ? (
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={onReset}
          className="mt-2"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Filters ({activeCount})
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      {/* Mobile Trigger */}
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters {activeCount > 0 ? `(${activeCount})` : ""}
        </Button>
        {typeof totalResults === "number" ? (
          <span className="text-xs font-medium text-slate-600">
            {totalResults} college{totalResults === 1 ? "" : "s"} found
          </span>
        ) : null}
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden rounded-2xl border border-slate-200 bg-white p-5 lg:block">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="font-heading text-base font-bold text-slate-900">
            Filter Colleges
          </h2>
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-semibold text-brand-orange-700 hover:underline cursor-pointer"
            >
              Reset
            </button>
          ) : null}
        </div>
        {fieldsBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter colleges"
        >
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-heading text-base font-bold text-slate-900">
                Filter Colleges
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {fieldsBody}
            <div className="mt-6 pt-3">
              <Button
                variant="primary"
                fullWidth
                onClick={() => setMobileOpen(false)}
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
