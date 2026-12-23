import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-slate-600"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1 hover:text-brand-blue-800"
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => (
        <span
          key={`${item.label}-${idx}`}
          className="inline-flex items-center gap-1.5"
        >
          <ChevronRight
            className="h-3.5 w-3.5 text-slate-400"
            aria-hidden="true"
          />
          {item.href ? (
            <Link href={item.href} className="hover:text-brand-blue-800">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-slate-900">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
