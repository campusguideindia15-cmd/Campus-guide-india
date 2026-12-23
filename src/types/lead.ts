
export type LeadStatus = "new" | "contacted" | "converted";

export type LeadType = "counselling" | "contact";

export interface Lead {
  id: string;
  leadType?: LeadType; // Optional for compatibility with existing records

  // Shared contact details
  name: string;
  phone: string;
  email: string;
  message?: string;

  // Counselling-specific details
  city?: string;
  state?: string;
  stream?: string;
  board?: string;
  percentage12th?: number | null;
  entranceExams?: string;
  interestedDomain?: string;
  interestedCourse?: string;
  preferredCities?: string[];
  budgetRange?: string;
  callbackPreference?: string;

  // Consent information — never assume consent for contact enquiries
  consentGiven?: boolean;
  consentTimestamp?: string;
  consentVersion?: string;

  // Lead management
  isDuplicatePhone?: boolean;
  duplicateOfLeadId?: string | null;
  customFields?: Record<string, string | string[] | boolean | number>;
  status: LeadStatus;
  sourcePage: string;
  assignedTo: string | null;
  notes: string;
  notificationSent: boolean;
  createdAt: string;
  updatedAt: string;
}
