import {
  adminCollegeSchema,
  adminCourseSchema,
  adminExamSchema,
} from "@/lib/validation/adminContent";

export type ImportEntityType = "colleges" | "courses" | "exams";

export interface ImportRowError {
  rowNumber: number;
  identifier: string;
  field: string;
  message: string;
}

export interface ImportValidationResult {
  validRows: Record<string, unknown>[];
  errors: ImportRowError[];
}

function splitList(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (typeof val !== "string") return [];
  return val
    .split(/[;|,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function str(val: unknown): string {
  return val === null || val === undefined ? "" : String(val).trim();
}

export function validateImportRows(
  entityType: ImportEntityType,
  rawRows: Record<string, unknown>[]
): ImportValidationResult {
  const validRows: Record<string, unknown>[] = [];
  const errors: ImportRowError[] = [];

  rawRows.forEach((raw, idx) => {
    const rowNumber = idx + 2; // +1 header, +1 1-indexed
    const identifier = str(raw.slug || raw.name || `Row ${rowNumber}`);

    let candidate: Record<string, unknown>;
    const schema =
      entityType === "colleges"
        ? adminCollegeSchema
        : entityType === "courses"
          ? adminCourseSchema
          : adminExamSchema;

    if (entityType === "colleges") {
      const minFee = Number(raw.minAnnualFeeINR || 0);
      const maxFee = Number(raw.maxAnnualFeeINR || minFee || 0);
      candidate = {
        slug: str(raw.slug),
        name: str(raw.name),
        shortName: str(raw.shortName || raw.name),
        tagline: str(raw.tagline),
        overview: str(raw.overview),
        highlights: splitList(raw.highlights),
        ownership: str(raw.ownership || "private").toLowerCase(),
        establishedYear: raw.establishedYear ? Number(raw.establishedYear) : 2000,
        accreditation: splitList(raw.accreditation),
        nirfRank: raw.nirfRank ? Number(raw.nirfRank) : null,
        location: {
          city: str(raw.city),
          state: str(raw.state),
          address: str(raw.address || `${str(raw.city)}, ${str(raw.state)}`),
        },
        domainIds: splitList(raw.domainIds),
        courseIds: splitList(raw.courseIds),
        courseOfferings: [],
        minAnnualFeeINR: Number.isFinite(minFee) ? minFee : 0,
        maxAnnualFeeINR: Number.isFinite(maxFee) ? maxFee : 0,
        examIds: splitList(raw.examIds),
        examNames: splitList(raw.examNames),
        eligibilitySummary: str(raw.eligibilitySummary),
        admissionProcess: splitList(raw.admissionProcess),
        cutoffs: [],
        placements: [],
        thumbnailUrl:
          str(raw.thumbnailUrl) || "/images/campus-placeholder.svg",
        gallery: [],
        faqs: [],
        featured: String(raw.featured).toLowerCase() === "true",
        verified: false,
        status: "draft", // Strictly forced to draft on bulk import
        seo: {
          title: str(raw.seoTitle || raw.name),
          description: str(raw.seoDescription || raw.tagline),
        },
      };
    } else if (entityType === "courses") {
      candidate = {
        slug: str(raw.slug),
        name: str(raw.name),
        shortName: str(raw.shortName || raw.name),
        domainId: str(raw.domainId),
        domainSlug: str(raw.domainSlug),
        degreeLevel: str(raw.degreeLevel || "UG"),
        duration: str(raw.duration || "3–4 Years"),
        overview: str(raw.overview),
        eligibility: str(raw.eligibility || "Class 12 passed"),
        subjects: splitList(raw.subjects),
        careers: splitList(raw.careers),
        salaryRange: {
          minLPA: Number(raw.salaryMinLPA || 0),
          maxLPA: Number(raw.salaryMaxLPA || 0),
          currency: "INR",
        },
        acceptedExamIds: splitList(raw.acceptedExamIds),
        faqs: [],
        status: "draft", // Strictly forced to draft
        seo: {
          title: str(raw.seoTitle || raw.name),
          description: str(raw.seoDescription || raw.overview),
        },
      };
    } else {
      candidate = {
        slug: str(raw.slug),
        name: str(raw.name),
        fullName: str(raw.fullName || raw.name),
        conductingBody: str(raw.conductingBody),
        domainIds: splitList(raw.domainIds),
        level: str(raw.level || "National"),
        mode: str(raw.mode || "Online (CBT)"),
        eligibility: str(raw.eligibility),
        importantDates: {
          registrationStart: str(raw.registrationStart) || undefined,
          registrationEnd: str(raw.registrationEnd) || undefined,
          examDate: str(raw.examDate) || undefined,
          resultDate: str(raw.resultDate) || undefined,
        },
        officialWebsite: str(raw.officialWebsite),
        description: str(raw.description),
        status: "draft", // Strictly forced to draft
      };
    }

    const parsed = schema.safeParse(candidate);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push({
          rowNumber,
          identifier,
          field: issue.path.join(".") || "row",
          message: issue.message,
        });
      }
    } else {
      validRows.push({
        ...parsed.data,
        status: "draft",
        isSample: false,
      });
    }
  });

  return { validRows, errors };
}

export const importCsvTemplates: Record<ImportEntityType, string> = {
  colleges: [
    "slug,name,shortName,tagline,ownership,city,state,address,establishedYear,nirfRank,accreditation,domainIds,examIds,examNames,minAnnualFeeINR,maxAnnualFeeINR,eligibilitySummary,featured",
    "pes-university-bengaluru,PES University Bengaluru,PES University,Private research university in Bengaluru for engineering and management,private,Bengaluru,Karnataka,100 Feet Ring Rd Banashankari,1972,100,NAAC A+;UGC,dom-engineering;dom-management,exam-jee-main,JEE Main;PESSAT,450000,480000,Class 12 PCM with 60% aggregate,false",
  ].join("\n"),
  courses: [
    "slug,name,shortName,domainId,domainSlug,degreeLevel,duration,eligibility,subjects,careers,salaryMinLPA,salaryMaxLPA,overview",
    "btech-ai-data-science,B.Tech in Artificial Intelligence & Data Science,B.Tech AI & DS,dom-engineering,engineering,UG,4 Years,Class 12 PCM with min 60%,Python;Linear Algebra;Deep Learning;Big Data,ML Engineer;Data Scientist;AI Architect,6,18,Undergraduate specialization focused on applied AI and statistical modeling.",
  ].join("\n"),
  exams: [
    "slug,name,fullName,conductingBody,domainIds,level,mode,eligibility,registrationStart,registrationEnd,examDate,officialWebsite,description",
    "nata,NATA,National Aptitude Test in Architecture,Council of Architecture,dom-design,National,Online (CBT),Class 12 PCM with 50% aggregate,March,April,April - July,https://www.nata.in,National aptitude examination for 5-year B.Arch admissions across India.",
  ].join("\n"),
};
