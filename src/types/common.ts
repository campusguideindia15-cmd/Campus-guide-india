export type ContentStatus = "draft" | "pending_review" | "published";

export interface SeoMeta {
  title: string;
  description: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface AIDraftPayload {
  summary?: string;
  overview?: string;
  faqs?: FAQItem[];
  generatedAt?: string;
  model?: string;
}
