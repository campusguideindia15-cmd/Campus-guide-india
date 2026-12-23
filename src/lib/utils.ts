import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind CSS classes safely without conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format an annual/total INR amount in concise Indian Rupee notation (e.g. ₹2.4L or ₹85,000). */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "Fee not listed";
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    const formatted = Number.isInteger(lakhs)
      ? lakhs.toFixed(0)
      : lakhs.toFixed(2).replace(/\.?0+$/, "");
    return `₹${formatted}L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format a min-max annual fee range concisely. */
export function formatFeeRange(minFee: number, maxFee: number): string {
  if (minFee <= 0 && maxFee <= 0) return "Contact for fee details";
  if (minFee === maxFee || maxFee <= 0) return `${formatINR(minFee)} / yr`;
  return `${formatINR(minFee)} – ${formatINR(maxFee)} / yr`;
}

/** Format ISO date string into readable Indian English date. */
export function formatDisplayDate(isoString: string | null | undefined): string {
  if (!isoString) return "Recently updated";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
