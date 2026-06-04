"use client";

import type { UserRole } from "@/types/auth";
import { useAuthStore } from "@/store/auth.store";
import { EmptyState } from "@/components/common/EmptyState";
import { ShieldAlert } from "lucide-react";

export function RoleGuard({ allowedRoles, children }: { allowedRoles: UserRole[]; children: React.ReactNode }) {
  const role = useAuthStore((state) => state.user?.role);
  if (!role || !allowedRoles.includes(role)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Access restricted"
        description="Your current role does not have permission to open this module."
      />
    );
  }
  return <>{children}</>;
}
