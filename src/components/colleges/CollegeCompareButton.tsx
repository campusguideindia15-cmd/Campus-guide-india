"use client";

import { GitCompareArrows } from "lucide-react";
import { useCompare } from "@/components/colleges/CompareProvider";
import { Button } from "@/components/ui/Button";

export function CollegeCompareButton({
  slug,
  shortName,
}: {
  slug: string;
  shortName: string;
}) {
  const { isCompared, toggleCompare } = useCompare();
  const active = isCompared(slug);

  return (
    <Button
      variant={active ? "primary" : "outline"}
      size="md"
      onClick={() => toggleCompare({ slug, shortName })}
    >
      <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
      {active ? "Added to Compare" : "Add to Compare"}
    </Button>
  );
}
