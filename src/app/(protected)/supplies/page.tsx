import { RoleGuard } from "@/components/providers/RoleGuard";
import { BackendEndpointMissing } from "@/components/common/BackendEndpointMissing";

export default function Page() {
  return <RoleGuard allowedRoles={["Admin", "OperationalManager"]}><BackendEndpointMissing title="Supplies endpoint not available" endpoint="/api/medical-supplies" /></RoleGuard>;
}
