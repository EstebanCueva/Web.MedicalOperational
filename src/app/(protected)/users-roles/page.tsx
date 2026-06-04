import { RoleGuard } from "@/components/providers/RoleGuard";
import { BackendEndpointMissing } from "@/components/common/BackendEndpointMissing";

export default function Page() {
  return <RoleGuard allowedRoles={["Admin"]}><BackendEndpointMissing title="Users & Roles endpoint not available" endpoint="/api/users" /></RoleGuard>;
}
