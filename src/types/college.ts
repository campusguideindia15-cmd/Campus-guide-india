import type { AIDraftPayload, ContentStatus, FAQItem, SeoMeta } from "./common";

export type CollegeOwnership =
  | "government"
  | "private"
  | "deemed"
  | "public_private";

export interface CollegeCourseOffering {
  courseId: string;
  courseName: string;
  courseSlug: string;
  annualFeeINR: number;
  totalFeeINR: number;
  seats?: number;
  duration: string;
  eligibility: string;
}

export interface CollegeCutoff {
  examName: string;
  year: number;
  category: string;
  scoreOrRank: string;
  courseName?: string;
}

export interface PlacementStat {
  year: number;
  averagePackageLPA: number;
  highestPackageLPA: number;
  medianPackageLPA?: number;
  placementRatePercent?: number;
  topRecruiters: string[];
}

export interface CollegeGalleryItem {
  url: string;
  caption?: string;
}

export interface College {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  overview: string;
  highlights: string[];
  ownership: CollegeOwnership;
  establishedYear: number;
  accreditation: string[];
  nirfRank: number | null;
  location: {
    city: string;
    state: string;
    address: string;
    pincode?: string;
  };
  domainIds: string[];
  courseIds: string[];
  courseOfferings: CollegeCourseOffering[];
  /** Denormalized & auto-recomputed from courseOfferings on every save */
  minAnnualFeeINR: number;
  /** Denormalized & auto-recomputed from courseOfferings on every save */
  maxAnnualFeeINR: number;
  examIds: string[];
  /** Denormalized & auto-recomputed from examIds on every save */
  examNames: string[];
  eligibilitySummary: string;
  admissionProcess: string[];
  cutoffs: CollegeCutoff[];
  /** Array of per-year placement statistics */
  placements: PlacementStat[];
  thumbnailUrl: string;
  gallery: CollegeGalleryItem[];
  faqs: FAQItem[];
  featured: boolean;
  verified?: boolean;
  isSample?: boolean;
  viewCount: number;
  status: ContentStatus;
  aiDraft?: AIDraftPayload;
  lastUpdatedAt: string;
  publishedAt: string | null;
  seo: SeoMeta;
  createdAt: string;
}
