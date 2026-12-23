"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2, Lock } from "lucide-react";
import type { CounsellingFormConfig } from "@/types/form";
import { cn } from "@/lib/utils";
import { validateStepValues } from "@/lib/validation/counselling";
import { Button } from "@/components/ui/Button";

export type StepFormValues = Record<string, string | string[] | boolean>;

interface StepFormProps {
  config: CounsellingFormConfig;
  initialValues?: StepFormValues;
  sourcePage?: string;
  onSubmitValues?: (
    values: StepFormValues,
    meta: { honeypot: string; startedAt: number; sourcePage: string }
  ) => Promise<void>;
}

export function StepForm({
  config,
  initialValues = {},
  sourcePage = "/counselling",
  onSubmitValues,
}: StepFormProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<StepFormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const steps = config.steps;
  const currentStep = steps[stepIndex];
  const isLastStep = stepIndex === steps.length - 1;

  const setFieldValue = (name: string, val: string | string[] | boolean) => {
    setValues((prev) => ({ ...prev, [name]: val }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const toggleMultiOption = (name: string, optionValue: string) => {
    const existing = Array.isArray(values[name])
      ? (values[name] as string[])
      : [];
    const next = existing.includes(optionValue)
      ? existing.filter((item) => item !== optionValue)
      : [...existing, optionValue];
    setFieldValue(name, next);
  };

  const validateCurrentStep = (): boolean => {
    const nextErrors = validateStepValues(stepIndex, values);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStepIndex((idx) => Math.min(idx + 1, steps.length - 1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setSubmitError(null);
    setSubmitMessage(null);
    try {
      if (onSubmitValues) {
        await onSubmitValues(values, { honeypot, startedAt, sourcePage });
      } else {
        setSubmitMessage("Form validated successfully.");
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit your request right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>
            Step {stepIndex + 1} of {steps.length}
          </span>
          <span className="text-brand-blue-800">{currentStep.title}</span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {steps.map((step, idx) => (
            <div
              key={step.id}
              className={cn(
                "h-2 rounded-full transition-colors",
                idx <= stepIndex ? "bg-brand-orange-600" : "bg-slate-200"
              )}
            />
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h2 className="font-heading text-xl font-bold text-slate-900 sm:text-2xl">
          {currentStep.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{currentStep.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Honeypot anti-spam trap */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="companyWebsite">Leave this blank</label>
          <input
            id="companyWebsite"
            name="companyWebsite"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {currentStep.fields.map((field) => {
            const fieldError = errors[field.name];
            const spanClass =
              field.colSpan === 2 ? "sm:col-span-2" : "sm:col-span-1";

            if (field.type === "checkbox") {
              const checked = values[field.name] === true;
              return (
                <div key={field.name} className={spanClass}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setFieldValue(field.name, e.target.checked)
                      }
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-blue-800"
                    />
                    <span>
                      {field.label}
                      {field.required ? (
                        <span className="ml-1 text-rose-600">*</span>
                      ) : null}
                    </span>
                  </label>
                  {fieldError ? (
                    <p className="mt-1 text-xs font-medium text-rose-700">
                      {fieldError}
                    </p>
                  ) : null}
                </div>
              );
            }

            if (field.type === "multiselect") {
              const selected = Array.isArray(values[field.name])
                ? (values[field.name] as string[])
                : [];
              return (
                <div key={field.name} className={spanClass}>
                  <span className="block text-sm font-semibold text-slate-800">
                    {field.label}
                    {field.required ? (
                      <span className="ml-1 text-rose-600">*</span>
                    ) : null}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {field.options?.map((opt) => {
                      const active = selected.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            toggleMultiOption(field.name, opt.value)
                          }
                          aria-pressed={active}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                            active
                              ? "border-brand-blue-800 bg-brand-blue-800 text-white"
                              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                          )}
                        >
                          {active ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : null}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {fieldError ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-700">
                      {fieldError}
                    </p>
                  ) : null}
                </div>
              );
            }

            const strVal =
              typeof values[field.name] === "string"
                ? (values[field.name] as string)
                : "";

            return (
              <div key={field.name} className={spanClass}>
                <label
                  htmlFor={`field-${field.name}`}
                  className="block text-sm font-semibold text-slate-800"
                >
                  {field.label}
                  {field.required ? (
                    <span className="ml-1 text-rose-600">*</span>
                  ) : null}
                </label>

                {field.type === "select" ? (
                  <select
                    id={`field-${field.name}`}
                    value={strVal}
                    onChange={(e) => setFieldValue(field.name, e.target.value)}
                    className={cn(
                      "mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900",
                      fieldError ? "border-rose-500" : "border-slate-300"
                    )}
                  >
                    <option value="">Select an option</option>
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    id={`field-${field.name}`}
                    rows={3}
                    value={strVal}
                    maxLength={field.maxLength}
                    placeholder={field.placeholder}
                    onChange={(e) => setFieldValue(field.name, e.target.value)}
                    className={cn(
                      "mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
                      fieldError ? "border-rose-500" : "border-slate-300"
                    )}
                  />
                ) : (
                  <input
                    id={`field-${field.name}`}
                    type={field.type}
                    value={strVal}
                    min={field.min}
                    max={field.max}
                    maxLength={field.maxLength}
                    placeholder={field.placeholder}
                    onChange={(e) => setFieldValue(field.name, e.target.value)}
                    className={cn(
                      "mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
                      fieldError ? "border-rose-500" : "border-slate-300"
                    )}
                  />
                )}

                {field.helperText && !fieldError ? (
                  <p className="mt-1 text-xs text-slate-500">
                    {field.helperText}
                  </p>
                ) : null}
                {fieldError ? (
                  <p className="mt-1 text-xs font-medium text-rose-700">
                    {fieldError}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        {submitError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-900"
          >
            {submitError}
          </div>
        ) : null}

        {submitMessage ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">
            {submitMessage}
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          {stepIndex > 0 ? (
            <Button
              variant="outline"
              onClick={() => setStepIndex((idx) => Math.max(0, idx - 1))}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Lock
                className="h-3.5 w-3.5 text-emerald-700"
                aria-hidden="true"
              />
              100% Free &amp; Confidential Counselling
            </span>
          )}

          {isLastStep ? (
            <Button type="submit" variant="accent" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Submitting...
                </>
              ) : (
                config.submitLabel
              )}
            </Button>
          ) : (
            <Button variant="primary" onClick={handleNext}>
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
