"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { useCompare } from "./CompareProvider";
import { Button } from "@/components/ui/Button";

export function CompareTray() {
  const pathname = usePathname();
  const { items, removeCompare, clearCompare, compareHref } = useCompare();

  if (
    items.length === 0 ||
    pathname.startsWith("/compare") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/counselling")
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Selected colleges for comparison"
      className="fixed bottom-[130px] left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-brand-blue-200 bg-white p-3 shadow-xl lg:bottom-6"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-blue-900">
            <GitCompareArrows
              className="h-4 w-4 text-brand-orange-600"
              aria-hidden="true"
            />
            Compare ({items.length}/3):
          </span>
          {items.map((item) => (
            <span
              key={item.slug}
              className="inline-flex items-center gap-1 rounded-full bg-brand-blue-50 px-2.5 py-0.5 text-xs font-medium text-brand-blue-900"
            >
              <span className="max-w-[110px] truncate">{item.shortName}</span>
              <button
                type="button"
                aria-label={`Remove ${item.shortName} from comparison`}
                onClick={() => removeCompare(item.slug)}
                className="cursor-pointer rounded-full p-0.5 text-brand-blue-700 hover:bg-brand-blue-100"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Clear
          </button>
          <Link href={compareHref}>
            <Button variant="primary" size="sm">
              Compare Now
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </aside>
  );
}
