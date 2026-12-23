import { Info } from "lucide-react";

interface SampleDataNoticeProps {
  visible?: boolean;
  context?: string;
}

/**
 * Visible banner rendered on pages displaying `isSample: true` placeholder entries.
 * Never claims sample numbers are verified live admission data.
 */
export function SampleDataNotice({
  visible = true,
  context = "college, course, and exam listings",
}: SampleDataNoticeProps) {
  if (!visible) return null;

  return (
    <div
      role="note"
      className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:text-sm"
    >
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
        aria-hidden="true"
      />
      <div>
        <strong className="font-semibold">Sample Data Notice:</strong> The{" "}
        {context} shown below are illustrative sample entries with approximate
        placeholder figures (marked <em>Sample Data</em>) because live
        Firestore records are not connected yet. Always verify official fees,
        cutoffs, and dates before applying.
      </div>
    </div>
  );
}
