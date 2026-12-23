export type AdminRole = "super_admin" | "editor" | "counsellor";

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface ChatbotLog {
  id: string;
  question: string;
  answeredFromDb: boolean;
  flaggedPromptInjection: boolean;
  matchedCollegeIds: string[];
  createdAt: string;
}
