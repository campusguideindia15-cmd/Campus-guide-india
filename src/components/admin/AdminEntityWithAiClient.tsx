"use client";

import { useState } from "react";
import {
  ContentCrudManager,
  type CrudRecord,
} from "@/components/admin/ContentCrudManager";
import { AIDraftPanel } from "@/components/admin/AIDraftPanel";

export function AdminEntityWithAiClient({
  collection,
  entityLabel,
  initialItems,
}: {
  collection: "colleges" | "courses";
  entityLabel: string;
  initialItems: CrudRecord[];
}) {
  const [items, setItems] = useState<CrudRecord[]>(initialItems);
  const [aiRecord, setAiRecord] = useState<CrudRecord | null>(null);

  const handleUpdated = (updated: CrudRecord) => {
    setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
    setAiRecord(updated);
  };

  return (
    <>
      <ContentCrudManager
        key={items.map((i) => `${i.id}:${i.status}:${i.updatedAt}`).join("|")}
        collection={collection}
        entityLabel={entityLabel}
        initialItems={items}
        onOpenAiDraft={(item) => setAiRecord(item)}
      />

      {aiRecord ? (
        <AIDraftPanel
          entityType={collection}
          record={aiRecord}
          onClose={() => setAiRecord(null)}
          onRecordUpdated={handleUpdated}
        />
      ) : null}
    </>
  );
}
