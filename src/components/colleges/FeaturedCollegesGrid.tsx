"use client";

import type { College } from "@/types";
import { CollegeCard } from "@/components/cards/CollegeCard";
import { useCompare } from "@/components/colleges/CompareProvider";

export function FeaturedCollegesGrid({ colleges }: { colleges: College[] }) {
  const { isCompared, toggleCompare } = useCompare();

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
  );
}
