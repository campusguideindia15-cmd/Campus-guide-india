export type FormFieldType =
  | "text"
  | "tel"
  | "email"
  | "number"
  | "select"
  | "multiselect"
  | "textarea"
  | "checkbox"
  | "radio";

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormFieldConfig {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  options?: FormFieldOption[];
  min?: number;
  max?: number;
  maxLength?: number;
  colSpan?: 1 | 2;
}

export interface FormStepConfig {
  id: string;
  title: string;
  subtitle: string;
  fields: FormFieldConfig[];
}

export interface CounsellingFormConfig {
  consentVersion: string;
  submitLabel: string;
  steps: FormStepConfig[];
}
