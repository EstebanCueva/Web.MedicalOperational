import { RoleGuard } from "@/components/providers/RoleGuard";
import { OperationalCompatibilityPage } from "@/features/operational-compatibility/OperationalCompatibilityPage";

export default function Page() {
  return <RoleGuard allowedRoles={["Admin", "OperationalManager"]}><OperationalCompatibilityPage /></RoleGuard>;
}
