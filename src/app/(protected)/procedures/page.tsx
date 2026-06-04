import { RoleGuard } from "@/components/providers/RoleGuard";
import { CrudResourcePage } from "@/features/resources/CrudResourcePage";
import { proceduresConfig } from "@/constants/resource-configs";

export default function Page() {
  return <RoleGuard allowedRoles={proceduresConfig.allowedRoles}><CrudResourcePage config={proceduresConfig} /></RoleGuard>;
}
