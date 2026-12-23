import type { ContentStatus, SeoMeta } from "./common";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  category: string;
  tags: string[];
  domainIds: string[];
  authorName: string;
  readTimeMinutes: number;
  status: ContentStatus;
  isSample?: boolean;
  publishedAt: string | null;
  updatedAt: string;
  seo: SeoMeta;
  createdAt: string;
}
