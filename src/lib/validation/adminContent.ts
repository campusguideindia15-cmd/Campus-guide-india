import { z } from "zod";

export const contentStatusSchema = z.enum([
  "draft",
  "pending_review",
  "published",
]);

const seoSchema = z
  .object({
    title: z.string().trim().default(""),
    description: z.string().trim().default(""),
  })
  .default({ title: "", description: "" });

const faqSchema = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
});

export const adminDomainSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(300),
  description: z.string().trim().default(""),
  icon: z.string().trim().default("book"),
  popularStreams: z.array(z.string().trim()).default([]),
  featured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).default(10),
  status: contentStatusSchema.default("draft"),
  seo: seoSchema,
});

export const adminCourseSchema = z.object({
  slug: z.string().trim().min(2).max(140),
  name: z.string().trim().min(2).max(200),
  shortName: z.string().trim().min(2).max(80),
  domainId: z.string().trim().min(1),
  domainSlug: z.string().trim().min(1),
  degreeLevel: z.enum(["UG", "Diploma", "Integrated"]).default("UG"),
  duration: z.string().trim().min(1),
  overview: z.string().trim().default(""),
  eligibility: z.string().trim().min(1),
  subjects: z.array(z.string().trim()).default([]),
  careers: z.array(z.string().trim()).default([]),
  salaryRange: z
    .object({
      minLPA: z.coerce.number().min(0).default(0),
      maxLPA: z.coerce.number().min(0).default(0),
      currency: z.literal("INR").default("INR"),
      note: z.string().trim().optional(),
    })
    .default({ minLPA: 0, maxLPA: 0, currency: "INR" }),
  acceptedExamIds: z.array(z.string().trim()).default([]),
  faqs: z.array(faqSchema).default([]),
  status: contentStatusSchema.default("draft"),
  seo: seoSchema,
});

const offeringSchema = z.object({
  courseId: z.string().trim().min(1),
  courseName: z.string().trim().min(1),
  courseSlug: z.string().trim().min(1),
  annualFeeINR: z.coerce.number().min(0),
  totalFeeINR: z.coerce.number().min(0),
  seats: z.coerce.number().int().min(0).optional(),
  duration: z.string().trim().default("3–4 Years"),
  eligibility: z.string().trim().default("Class 12 passed"),
});

const placementSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  averagePackageLPA: z.coerce.number().min(0),
  highestPackageLPA: z.coerce.number().min(0),
  medianPackageLPA: z.coerce.number().min(0).optional(),
  placementRatePercent: z.coerce.number().min(0).max(100).optional(),
  topRecruiters: z.array(z.string().trim()).default([]),
});

const cutoffSchema = z.object({
  examName: z.string().trim().min(1),
  year: z.coerce.number().int().min(2000).max(2100),
  category: z.string().trim().min(1),
  scoreOrRank: z.string().trim().min(1),
  courseName: z.string().trim().optional(),
});

export const adminCollegeSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2).max(220),
  shortName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(320),
  overview: z.string().trim().default(""),
  highlights: z.array(z.string().trim()).default([]),
  ownership: z
    .enum(["government", "private", "deemed", "public_private"])
    .default("private"),
  establishedYear: z.coerce.number().int().min(1800).max(2100).default(2000),
  accreditation: z.array(z.string().trim()).default([]),
  nirfRank: z.coerce.number().int().positive().nullable().default(null),
  location: z.object({
    city: z.string().trim().min(1),
    state: z.string().trim().min(1),
    address: z.string().trim().default(""),
    pincode: z.string().trim().optional(),
  }),
  domainIds: z.array(z.string().trim()).default([]),
  courseIds: z.array(z.string().trim()).default([]),
  courseOfferings: z.array(offeringSchema).default([]),
  minAnnualFeeINR: z.coerce.number().min(0).default(0),
  maxAnnualFeeINR: z.coerce.number().min(0).default(0),
  examIds: z.array(z.string().trim()).default([]),
  examNames: z.array(z.string().trim()).default([]),
  eligibilitySummary: z.string().trim().default(""),
  admissionProcess: z.array(z.string().trim()).default([]),
  cutoffs: z.array(cutoffSchema).default([]),
  placements: z.array(placementSchema).default([]),
  thumbnailUrl: z.string().trim().default("/images/campus-placeholder.svg"),
  gallery: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        caption: z.string().trim().optional(),
      })
    )
    .default([]),
  faqs: z.array(faqSchema).default([]),
  featured: z.boolean().default(false),
  verified: z.boolean().default(false),
  status: contentStatusSchema.default("draft"),
  seo: seoSchema,
});

export const adminExamSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(100),
  fullName: z.string().trim().min(2).max(220),
  conductingBody: z.string().trim().min(2).max(160),
  domainIds: z.array(z.string().trim()).default([]),
  level: z.enum(["National", "State", "University"]).default("National"),
  mode: z
    .enum(["Online (CBT)", "Offline (Pen & Paper)", "Hybrid"])
    .default("Online (CBT)"),
  eligibility: z.string().trim().min(2),
  importantDates: z
    .object({
      registrationStart: z.string().trim().optional(),
      registrationEnd: z.string().trim().optional(),
      examDate: z.string().trim().optional(),
      resultDate: z.string().trim().optional(),
      cycleNote: z.string().trim().optional(),
    })
    .default({}),
  officialWebsite: z.string().trim().url("Enter a valid https:// official URL"),
  description: z.string().trim().default(""),
  status: contentStatusSchema.default("draft"),
});

export const adminBlogSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  title: z.string().trim().min(3).max(220),
  excerpt: z.string().trim().min(5).max(400),
  content: z.string().trim().min(20),
  coverImageUrl: z.string().trim().default("/images/campus-placeholder.svg"),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim()).default([]),
  domainIds: z.array(z.string().trim()).default([]),
  authorName: z.string().trim().default("Campus Guide Editorial Team"),
  readTimeMinutes: z.coerce.number().int().min(1).max(60).default(5),
  status: contentStatusSchema.default("draft"),
  seo: seoSchema,
});

export const collectionSchemas = {
  domains: adminDomainSchema,
  courses: adminCourseSchema,
  colleges: adminCollegeSchema,
  exams: adminExamSchema,
  blogPosts: adminBlogSchema,
} as const;
