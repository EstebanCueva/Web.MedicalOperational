import { RoleGuard } from "@/components/providers/RoleGuard";
import { ClientAppointmentsPage } from "@/features/client-appointments/ClientAppointmentsPage";

export default function Page() {
  return <RoleGuard allowedRoles={["Receptionist", "Doctor"]}><ClientAppointmentsPage /></RoleGuard>;
}
