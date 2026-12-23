import type { ContentStatus } from "./common";

export interface Exam {
  id: string;
  slug: string;
  name: string;
  fullName: string;
  conductingBody: string;
  domainIds: string[];
  level: "National" | "State" | "University";
  mode: "Online (CBT)" | "Offline (Pen & Paper)" | "Hybrid";
  eligibility: string;
  importantDates: {
    registrationStart?: string;
    registrationEnd?: string;
    examDate?: string;
    resultDate?: string;
    cycleNote?: string;
  };
  officialWebsite: string;
  description: string;
  status: ContentStatus;
  isSample?: boolean;
  lastUpdatedAt: string;
  createdAt: string;
}
