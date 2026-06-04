import type { UserRole } from "@/types/auth";

export const roleLabels: Record<UserRole, string> = {
  Admin: "Admin",
  OperationalManager: "Operational Manager",
  Receptionist: "Receptionist",
  Doctor: "Doctor"
};

export function canAccess(role: UserRole | undefined, allowedRoles: UserRole[]) {
  if (!role) return false;
  return allowedRoles.includes(role);
}
