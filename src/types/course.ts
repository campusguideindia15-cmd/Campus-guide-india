import type { AIDraftPayload, ContentStatus, FAQItem, SeoMeta } from "./common";

export interface SalaryRange {
  minLPA: number;
  maxLPA: number;
  currency: "INR";
  note?: string;
}

export interface Course {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  domainId: string;
  domainSlug: string;
  degreeLevel: "UG" | "Diploma" | "Integrated";
  duration: string;
  overview: string;
  eligibility: string;
  subjects: string[];
  careers: string[];
  salaryRange: SalaryRange;
  acceptedExamIds: string[];
  faqs: FAQItem[];
  status: ContentStatus;
  isSample?: boolean;
  aiDraft?: AIDraftPayload;
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
}
