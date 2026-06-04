import { RoleGuard } from "@/components/providers/RoleGuard";
import { CrudResourcePage } from "@/features/resources/CrudResourcePage";
import { patientsConfig } from "@/constants/resource-configs";
import type { ResourceConfig } from "@/types/resource";

const myPatientsConfig: ResourceConfig = {
  ...patientsConfig,
  title: "Patients",
  description: "Patient records from GET /api/patients. The current backend does not expose a doctor-specific /my endpoint.",
  queryKey: ["patients"]
};

export default function Page() {
  return <RoleGuard allowedRoles={["Doctor"]}><CrudResourcePage config={myPatientsConfig} /></RoleGuard>;
}
