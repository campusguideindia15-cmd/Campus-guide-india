"use client";

import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import type { College } from "@/types";
import type { CollegeSortOption } from "@/lib/repositories/colleges";
import { CollegeCard } from "@/components/cards/CollegeCard";
import {
  FilterPanel,
  type CollegeFilterValues,
  type FilterOption,
} from "@/components/colleges/FilterPanel";
import { useCompare } from "@/components/colleges/CompareProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";

interface CollegesDirectoryClientProps {
  colleges: College[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  initialFilters: CollegeFilterValues;
  initialSort: CollegeSortOption;
  domains: FilterOption[];
  courses: FilterOption[];
  states: FilterOption[];
  exams: FilterOption[];
}

export function CollegesDirectoryClient({
  colleges,
  totalCount,
  currentPage,
  totalPages,
  initialFilters,
  initialSort,
  domains,
  courses,
  states,
  exams,
}: CollegesDirectoryClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isCompared, toggleCompare } = useCompare();

  const buildQueryString = useMemo(
    () =>
      (
        nextFilters: CollegeFilterValues,
        nextSort: CollegeSortOption,
        nextPage: number
      ) => {
        const sp = new URLSearchParams();
        if (nextFilters.query) sp.set("q", nextFilters.query);
        if (nextFilters.domain) sp.set("domain", nextFilters.domain);
        if (nextFilters.course) sp.set("course", nextFilters.course);
        if (nextFilters.state) sp.set("state", nextFilters.state);
        if (nextFilters.ownership) sp.set("ownership", nextFilters.ownership);
        if (nextFilters.feeMax) sp.set("feeMax", nextFilters.feeMax);
        if (nextFilters.exam) sp.set("exam", nextFilters.exam);
        if (nextSort && nextSort !== "featured") sp.set("sort", nextSort);
        if (nextPage > 1) sp.set("page", String(nextPage));
        const qs = sp.toString();
        return qs ? `${pathname}?${qs}` : pathname;
      },
    [pathname]
  );

  const handleFilterChange = (next: CollegeFilterValues) => {
    router.replace(buildQueryString(next, initialSort, 1), { scroll: false });
  };

  const handleSortChange = (nextSort: CollegeSortOption) => {
    router.replace(buildQueryString(initialFilters, nextSort, 1), {
      scroll: false,
    });
  };

  const handleReset = () => {
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <FilterPanel
          values={initialFilters}
          onChange={handleFilterChange}
          onReset={handleReset}
          domains={domains}
          courses={courses}
          states={states}
          exams={exams}
          totalResults={totalCount}
        />
      </div>

      <div className="lg:col-span-9">
        {/* Results Bar */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-slate-700">
            Showing{" "}
            <span className="font-bold text-slate-900">{colleges.length}</span>{" "}
            of <span className="font-bold text-slate-900">{totalCount}</span>{" "}
            college{totalCount === 1 ? "" : "s"}
          </p>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <label htmlFor="sort-colleges" className="text-xs font-semibold text-slate-600">
              Sort by:
            </label>
            <select
              id="sort-colleges"
              value={initialSort}
              onChange={(e) =>
                handleSortChange(e.target.value as CollegeSortOption)
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800"
            >
              <option value="featured">Featured &amp; Rank</option>
              <option value="rank_asc">NIRF Rank (Best First)</option>
              <option value="fee_asc">Annual Fee (Low to High)</option>
              <option value="fee_desc">Annual Fee (High to Low)</option>
              <option value="placement_desc">Avg Placement (Highest)</option>
            </select>
          </div>
        </div>

        {colleges.length === 0 ? (
          <EmptyState
            title="No colleges match your filters"
            description="Try widening your fee range, clearing the state filter, or requesting a custom shortlist from our counsellors."
            actionLabel="Reset All Filters"
            onAction={handleReset}
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {colleges.map((college) => (
                <CollegeCard
                  key={college.id}
                  college={college}
                  isCompared={isCompared(college.slug)}
                  onToggleCompare={(col) =>
                    toggleCompare({ slug: col.slug, shortName: col.shortName })
                  }
                />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              buildHref={(page) =>
                buildQueryString(initialFilters, initialSort, page)
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
