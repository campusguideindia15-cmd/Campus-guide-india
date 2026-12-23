import { z } from "zod";
import { counsellingFormConfig } from "@/config/counselling-form";
import type { FormFieldConfig } from "@/types/form";

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/** Normalizes spaces/hyphens and optional +91 prefix down to 10 digits when applicable. */
export function normalizeIndianPhone(raw: string): string {
  const digitsOnly = raw.replace(/[\s\-()]/g, "");
  if (digitsOnly.startsWith("+91") && digitsOnly.length === 13) {
    return digitsOnly.slice(3);
  }
  if (digitsOnly.startsWith("91") && digitsOnly.length === 12) {
    return digitsOnly.slice(2);
  }
  if (digitsOnly.startsWith("0") && digitsOnly.length === 11) {
    return digitsOnly.slice(1);
  }
  return digitsOnly;
}

const CORE_LEAD_FIELDS = new Set([
  "name",
  "phone",
  "email",
  "city",
  "state",
  "stream",
  "board",
  "percentage12th",
  "entranceExams",
  "interestedDomain",
  "interestedCourse",
  "preferredCities",
  "budgetRange",
  "callbackPreference",
  "consentGiven",
]);

function buildFieldZodSchema(field: FormFieldConfig): z.ZodTypeAny {
  if (field.type === "checkbox") {
    if (field.required) {
      return z.literal(true, {
        message: "Please accept this consent checkbox to continue.",
      });
    }
    return z.boolean().optional().default(false);
  }

  if (field.type === "multiselect") {
    const arr = z.array(z.string().trim().min(1));
    if (field.required) {
      return arr.min(1, `Select at least one option for ${field.label}.`);
    }
    return arr.optional().default([]);
  }

  if (field.type === "tel") {
    const base = z
      .string()
      .transform((val) => normalizeIndianPhone(val.trim()));
    if (field.required) {
      return base.refine(
        (val) => INDIAN_MOBILE_REGEX.test(val),
        "Enter a valid 10-digit Indian mobile number."
      );
    }
    return base.refine(
      (val) => val === "" || INDIAN_MOBILE_REGEX.test(val),
      "Enter a valid 10-digit Indian mobile number."
    );
  }

  if (field.type === "email") {
    if (field.required) {
      return z
        .string()
        .trim()
        .min(1, `${field.label} is required.`)
        .email("Enter a valid email address.");
    }
    return z
      .string()
      .trim()
      .refine(
        (v) => v === "" || z.string().email().safeParse(v).success,
        "Enter a valid email address."
      );
  }

  if (field.type === "number") {
    return z.preprocess(
      (val) => {
        if (val === "" || val === null || val === undefined) return undefined;
        return typeof val === "number" ? val : Number(val);
      },
      (() => {
        let num = z.number({ message: `Enter a valid number for ${field.label}.` });
        if (typeof field.min === "number") {
          num = num.min(field.min, `Minimum allowed value is ${field.min}.`);
        }
        if (typeof field.max === "number") {
          num = num.max(field.max, `Maximum allowed value is ${field.max}.`);
        }
        return field.required
          ? num
          : num.optional().nullable().default(null);
      })()
    );
  }

  // text / select / textarea / radio
  let str = z.string().trim();
  if (field.maxLength) {
    str = str.max(field.maxLength, `Maximum ${field.maxLength} characters allowed.`);
  }
  if (field.required) {
    return str.min(1, `${field.label} is required.`);
  }
  return str.optional().default("");
}

/** Builds a Zod object schema dynamically for any subset of form fields. */
export function buildFieldsZodSchema(fields: FormFieldConfig[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    shape[field.name] = buildFieldZodSchema(field);
  }
  return z.object(shape);
}

const allConfiguredFields = counsellingFormConfig.steps.flatMap(
  (step) => step.fields
);

export const counsellingPayloadSchema = z.object({
  values: buildFieldsZodSchema(allConfiguredFields),
  honeypot: z.string().optional().default(""),
  startedAt: z.number().optional(),
  sourcePage: z.string().trim().max(300).optional().default("/counselling"),
});

export const contactPayloadSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  phone: z
    .string()
    .trim()
    .transform((value) => normalizeIndianPhone(value))
    .refine(
      (value) => value === "" || INDIAN_MOBILE_REGEX.test(value),
      "Enter a valid 10-digit Indian mobile number."
    )
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(10, "Message must contain at least 10 characters.")
    .max(3000, "Message cannot exceed 3000 characters."),
  honeypot: z.string().optional().default(""),
  startedAt: z.number().optional(),
  sourcePage: z.string().trim().max(300).optional().default("/contact"),
});


/** Validates one step on the client using the exact same Zod rules as the server. */
export function validateStepValues(
  stepIndex: number,
  values: Record<string, unknown>
): Record<string, string> {
  const step = counsellingFormConfig.steps[stepIndex];
  if (!step) return {};

  const schema = buildFieldsZodSchema(step.fields);
  const parsed = schema.safeParse(values);
  if (parsed.success) return {};

  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const fieldName = String(issue.path[0] ?? "");
    if (fieldName && !errors[fieldName]) {
      errors[fieldName] = issue.message;
    }
  }
  return errors;
}

/** Splits validated dynamic form output into core Lead columns + customFields. */
export function partitionLeadValues(
  validated: Record<string, unknown>
): {
  core: {
    name: string;
    phone: string;
    email: string;
    city: string;
    state: string;
    stream: string;
    board: string;
    percentage12th: number | null;
    entranceExams: string;
    interestedDomain: string;
    interestedCourse: string;
    preferredCities: string[];
    budgetRange: string;
    callbackPreference: string;
    consentGiven: boolean;
  };
  customFields: Record<string, string | string[] | boolean | number>;
} {
  const customFields: Record<string, string | string[] | boolean | number> = {};
  for (const [key, val] of Object.entries(validated)) {
    if (!CORE_LEAD_FIELDS.has(key) && val !== undefined && val !== null) {
      if (
        typeof val === "string" ||
        typeof val === "boolean" ||
        typeof val === "number" ||
        Array.isArray(val)
      ) {
        customFields[key] = val as string | string[] | boolean | number;
      }
    }
  }

  return {
    core: {
      name: String(validated.name ?? ""),
      phone: String(validated.phone ?? ""),
      email: String(validated.email ?? ""),
      city: String(validated.city ?? ""),
      state: String(validated.state ?? ""),
      stream: String(validated.stream ?? ""),
      board: String(validated.board ?? ""),
      percentage12th:
        typeof validated.percentage12th === "number"
          ? validated.percentage12th
          : null,
      entranceExams: String(validated.entranceExams ?? ""),
      interestedDomain: String(validated.interestedDomain ?? ""),
      interestedCourse: String(validated.interestedCourse ?? ""),
      preferredCities: Array.isArray(validated.preferredCities)
        ? (validated.preferredCities as string[])
        : [],
      budgetRange: String(validated.budgetRange ?? ""),
      callbackPreference: String(validated.callbackPreference ?? ""),
      consentGiven: Boolean(validated.consentGiven),
    },
    customFields,
  };
}
