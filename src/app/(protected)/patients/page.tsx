import { RoleGuard } from "@/components/providers/RoleGuard";
import { CrudResourcePage } from "@/features/resources/CrudResourcePage";
import { patientsConfig } from "@/constants/resource-configs";

export default function Page() {
  return <RoleGuard allowedRoles={patientsConfig.allowedRoles}><CrudResourcePage config={patientsConfig} /></RoleGuard>;
}
