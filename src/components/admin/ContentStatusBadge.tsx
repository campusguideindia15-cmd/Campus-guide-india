import type { ContentStatus } from "@/types";
import { Badge } from "@/components/ui/Badge";

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  if (status === "published") {
    return <Badge variant="emerald">Published</Badge>;
  }
  if (status === "pending_review") {
    return <Badge variant="amber">Pending Review</Badge>;
  }
  return <Badge variant="neutral">Draft</Badge>;
}
