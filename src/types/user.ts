import type { UserRole } from "./auth";

export interface UserAccount {
  id: string;
  code: string;
  fullName: string;
  email: string;
  role: UserRole;
  doctorLinked: boolean;
  status: "Active" | "Inactive";
  lastLogin: string;
}

export interface PermissionItem {
  name: string;
  description: string;
  access: "Full Access" | "Read Only" | "No Access";
}
