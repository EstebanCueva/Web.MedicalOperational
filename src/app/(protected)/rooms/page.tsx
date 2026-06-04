import { RoleGuard } from "@/components/providers/RoleGuard";
import { CrudResourcePage } from "@/features/resources/CrudResourcePage";
import { roomsConfig } from "@/constants/resource-configs";

export default function Page() {
  return <RoleGuard allowedRoles={roomsConfig.allowedRoles}><CrudResourcePage config={roomsConfig} /></RoleGuard>;
}
