import Link from "next/link";
import { ArrowRight, Briefcase, Clock, IndianRupee } from "lucide-react";
import type { Course } from "@/types";
import { Badge } from "@/components/ui/Badge";

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="blue">{course.degreeLevel}</Badge>
        <div className="flex items-center gap-2">
          {course.isSample ? <Badge variant="sample">Sample Data</Badge> : null}
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {course.duration}
          </span>
        </div>
      </div>

      <h3 className="mt-3 font-heading text-lg font-bold text-slate-900">
        <Link
          href={`/courses/${course.slug}`}
          className="hover:text-brand-blue-800"
        >
          {course.name}
        </Link>
      </h3>

      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
        {course.overview}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
        <div>
          <span className="flex items-center gap-1 text-slate-500">
            <IndianRupee className="h-3 w-3" aria-hidden="true" />
            Starting Salary
          </span>
          <p className="mt-0.5 font-semibold text-slate-900">
            ₹{course.salaryRange.minLPA}–{course.salaryRange.maxLPA} LPA
          </p>
        </div>
        <div>
          <span className="flex items-center gap-1 text-slate-500">
            <Briefcase className="h-3 w-3" aria-hidden="true" />
            Top Role
          </span>
          <p className="mt-0.5 truncate font-semibold text-slate-900">
            {course.careers[0] || "Multiple Roles"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-500">
          Eligibility: {course.eligibility.slice(0, 34)}
          {course.eligibility.length > 34 ? "…" : ""}
        </span>
        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-blue-800 hover:text-brand-orange-700"
        >
          Explore
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
