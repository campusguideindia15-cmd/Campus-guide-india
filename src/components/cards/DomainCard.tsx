import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Cpu,
  Palette,
  Scale,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import type { Domain } from "@/types";
import { Badge } from "@/components/ui/Badge";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  cpu: Cpu,
  stethoscope: Stethoscope,
  briefcase: Briefcase,
  scale: Scale,
  palette: Palette,
  trending: TrendingUp,
  book: BookOpen,
};

export function DomainCard({ domain }: { domain: Domain }) {
  const Icon = iconMap[domain.icon] ?? BookOpen;

  return (
    <Link
      href={`/domains/${domain.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-blue-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue-50 text-brand-blue-800 transition-colors group-hover:bg-brand-blue-800 group-hover:text-white">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        {domain.isSample ? <Badge variant="sample">Sample</Badge> : null}
      </div>

      <h3 className="mt-4 font-heading text-lg font-bold text-slate-900 group-hover:text-brand-blue-800">
        {domain.name}
      </h3>
      <p className="mt-1 text-sm text-slate-600">{domain.tagline}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {domain.popularStreams.map((stream) => (
          <Badge key={stream} variant="neutral">
            {stream}
          </Badge>
        ))}
      </div>

      <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-blue-800 group-hover:text-brand-orange-700">
        Explore Colleges
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </Link>
  );
}
