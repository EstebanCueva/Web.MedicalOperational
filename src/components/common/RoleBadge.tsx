import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/types/auth";
import { roleLabels } from "@/lib/roles";

function isUserRole(role: string): role is UserRole {
  return ["Admin", "OperationalManager", "Receptionist", "Doctor"].includes(role);
}

export function RoleBadge({ role }: { role: UserRole | string }) {
  const safeRole = isUserRole(role) ? role : "Receptionist";
  const variant = safeRole === "Admin" ? "default" : safeRole === "Doctor" ? "teal" : safeRole === "Receptionist" ? "purple" : "warning";
  return <Badge variant={variant as never}>{isUserRole(role) ? roleLabels[safeRole] : role}</Badge>;
}
