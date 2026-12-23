"use client";

import { useRouter } from "next/navigation";
import { counsellingFormConfig } from "@/config/counselling-form";
import { trackEvent } from "@/lib/analytics";
import { StepForm, type StepFormValues } from "@/components/forms/StepForm";

interface CounsellingFormClientProps {
  initialValues?: StepFormValues;
  sourcePage: string;
}

export function CounsellingFormClient({
  initialValues,
  sourcePage,
}: CounsellingFormClientProps) {
  const router = useRouter();

  const handleSubmit = async (
    values: StepFormValues,
    meta: { honeypot: string; startedAt: number; sourcePage: string }
  ) => {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        values,
        honeypot: meta.honeypot,
        startedAt: meta.startedAt,
        sourcePage: meta.sourcePage,
      }),
    });

    const data = (await response.json()) as {
      ok?: boolean;
      leadId?: string;
      isDuplicatePhone?: boolean;
      persisted?: boolean;
      error?: string;
      fieldErrors?: Record<string, string>;
    };

    if (!response.ok || !data.ok) {
      const firstFieldErr = data.fieldErrors
        ? Object.values(data.fieldErrors)[0]
        : undefined;
      throw new Error(
        firstFieldErr || data.error || "Could not submit your counselling form."
      );
    }

    trackEvent("lead_submitted", {
      domain: String(values.interestedDomain || "unknown"),
      sourcePage: meta.sourcePage,
    });

    const sp = new URLSearchParams();
    if (data.leadId) sp.set("ref", data.leadId);
    if (data.isDuplicatePhone) sp.set("repeat", "1");
    if (data.persisted === false) sp.set("preview", "1");
    router.push(`/counselling/success?${sp.toString()}`);
  };

  return (
    <StepForm
      config={counsellingFormConfig}
      initialValues={initialValues}
      sourcePage={sourcePage}
      onSubmitValues={handleSubmit}
    />
  );
}
