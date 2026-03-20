export type UserRole = "superadmin" | "admin" | "user";

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  companyId?: string;
  companyName?: string;
}

