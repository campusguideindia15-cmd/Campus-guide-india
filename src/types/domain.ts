import type { ContentStatus, SeoMeta } from "./common";

export interface Domain {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  popularStreams: string[];
  featured: boolean;
  displayOrder: number;
  status: ContentStatus;
  isSample?: boolean;
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
}
