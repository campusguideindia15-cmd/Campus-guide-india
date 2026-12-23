import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "neutral"
    | "blue"
    | "orange"
    | "emerald"
    | "amber"
    | "rose"
    | "sample";
}

const badgeVariants: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  blue: "bg-brand-blue-50 text-brand-blue-800 border-brand-blue-100",
  orange: "bg-brand-orange-50 text-brand-orange-700 border-brand-orange-100",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  rose: "bg-rose-50 text-rose-800 border-rose-200",
  sample: "bg-amber-100 text-amber-900 border-amber-300 font-semibold",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  );
}
