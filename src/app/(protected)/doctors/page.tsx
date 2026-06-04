import { RoleGuard } from "@/components/providers/RoleGuard";
import { CrudResourcePage } from "@/features/resources/CrudResourcePage";
import { doctorsConfig } from "@/constants/resource-configs";

export default function Page() {
  return <RoleGuard allowedRoles={doctorsConfig.allowedRoles}><CrudResourcePage config={doctorsConfig} /></RoleGuard>;
}
