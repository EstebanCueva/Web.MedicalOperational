import { useQuery } from "@tanstack/react-query";
import { CalendarDays, DoorOpen, Stethoscope, UsersRound } from "lucide-react";
import { AppointmentStatusValue, getAppointmentStatusLabel, getAppointmentStatusValue } from "@/constants/appointment-status";
import { appointmentsService } from "@/services/appointments.service";
import { doctorsService } from "@/services/doctors.service";
import { patientsService } from "@/services/patients.service";
import { roomsService } from "@/services/rooms.service";
import { normalizeStatus, type ApiRecord } from "@/lib/api-utils";
import type { Appointment } from "@/types/appointment";

function value(record: ApiRecord, keys: string[], fallback = "") {
  for (const key of keys) {
    const current = record[key];
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  return fallback;
}

function isActive(record: ApiRecord) {
  const status = normalizeStatus(value(record, ["status", "Status"], ""));
  if (typeof record.isActive === "boolean") return record.isActive;
  if (typeof record.IsActive === "boolean") return record.IsActive;
  return !status || status === "active" || status === "available" || status === "ready";
}

function isAvailableRoom(record: ApiRecord) {
  const status = normalizeStatus(value(record, ["status", "Status"], ""));
  if (typeof record.isAvailable === "boolean") return record.isAvailable;
  if (typeof record.IsAvailable === "boolean") return record.IsAvailable;
  return status === "available" || status === "ready" || isActive(record);
}

function appointmentDate(appointment: Appointment) {
  return value(appointment, ["startDate", "StartDate", "date", "appointmentDate", "Date", "AppointmentDate"], new Date().toISOString()).substring(0, 10);
}

function appointmentTime(appointment: Appointment) {
  const start = value(appointment, ["startDate", "StartDate"], "");
  if (start.includes("T")) return start.split("T")[1]?.substring(0, 5) ?? "";
  return value(appointment, ["time", "appointmentTime", "Time", "AppointmentTime"], "").substring(0, 5);
}

function buildChart(appointments: Appointment[]) {
  const grouped = new Map<string, { date: string; Completed: number; Scheduled: number; Cancelled: number }>();
  for (const appointment of appointments) {
    const date = appointmentDate(appointment);
    const row = grouped.get(date) ?? { date, Completed: 0, Scheduled: 0, Cancelled: 0 };
    const status = getAppointmentStatusValue(value(appointment, ["status", "Status"], String(AppointmentStatusValue.Scheduled)));
    if (status === AppointmentStatusValue.Completed) row.Completed += 1;
    else if (status === AppointmentStatusValue.Cancelled) row.Cancelled += 1;
    else row.Scheduled += 1;
    grouped.set(date, row);
  }
  return Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
}

function buildActivity(appointments: Appointment[]) {
  return appointments.slice(0, 6).map((appointment) => ({
    title: `${getAppointmentStatusLabel(value(appointment, ["status", "Status"], String(AppointmentStatusValue.Pending)))} appointment`,
    description: `${value(appointment, ["appointmentCode", "AppointmentCode"], "Appointment")} • ${value(appointment, ["procedureName", "ProcedureName", "name", "Name", "procedureId", "ProcedureId"], "Procedure")}`,
    time: appointmentTime(appointment),
    icon: CalendarDays,
    tone: getAppointmentStatusValue(value(appointment, ["status", "Status"])) === AppointmentStatusValue.Cancelled ? ("orange" as const) : ("teal" as const)
  }));
}

export function useDashboardData() {
  return useQuery({
    queryKey: ["dashboard-live"],
    queryFn: async () => {
      const [patients, doctors, rooms, appointments] = await Promise.all([
        patientsService.getAll(),
        doctorsService.getAll(),
        roomsService.getAll(),
        appointmentsService.getAll()
      ]);

      const pendingAppointments = appointments.filter((item) => getAppointmentStatusValue(value(item, ["status", "Status"])) === AppointmentStatusValue.Pending);
      const dashboardMetrics = [
        { label: "Patients", value: patients.length, icon: UsersRound, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "blue" as const },
        { label: "Doctors", value: doctors.filter(isActive).length, icon: Stethoscope, trend: { value: `${doctors.length} total`, direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "teal" as const },
        { label: "Rooms Available", value: rooms.filter(isAvailableRoom).length, icon: DoorOpen, trend: { value: `${rooms.length} total`, direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "purple" as const },
        { label: "Pending Appointments", value: pendingAppointments.length, icon: CalendarDays, trend: { value: `${appointments.length} total`, direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "orange" as const }
      ];

      return {
        patients,
        doctors,
        rooms,
        appointments,
        dashboardMetrics,
        appointmentsChartData: buildChart(appointments),
        recentActivity: buildActivity(appointments),
        compatibilityScore: appointments.length ? Math.round(((appointments.length - pendingAppointments.length) / appointments.length) * 100) : 0
      };
    }
  });
}
