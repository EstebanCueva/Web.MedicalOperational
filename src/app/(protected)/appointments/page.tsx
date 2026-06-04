import { RoleGuard } from "@/components/providers/RoleGuard";
import { AppointmentsPage } from "@/features/appointments/AppointmentsPage";

export default function Page() {
  return <RoleGuard allowedRoles={["Admin", "OperationalManager", "Receptionist", "Doctor"]}><AppointmentsPage /></RoleGuard>;
}
