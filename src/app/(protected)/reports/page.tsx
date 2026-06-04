import { RoleGuard } from "@/components/providers/RoleGuard";
import { BackendEndpointMissing } from "@/components/common/BackendEndpointMissing";

export default function Page() {
  return <RoleGuard allowedRoles={["Admin", "OperationalManager"]}><BackendEndpointMissing title="Reports endpoint not available" endpoint="/api/reports" /></RoleGuard>;
}
