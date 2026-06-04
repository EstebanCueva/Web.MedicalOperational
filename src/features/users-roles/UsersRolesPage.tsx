"use client";

import { BackendEndpointMissing } from "@/components/common/BackendEndpointMissing";

export function UsersRolesPage() {
  return <BackendEndpointMissing title="Users & Roles endpoint not available" endpoint="/api/users" />;
}
