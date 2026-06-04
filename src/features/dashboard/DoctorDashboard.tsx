"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, FileCheck2, Plus } from "lucide-react";
import { AppointmentTimeline } from "@/components/common/AppointmentTimeline";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { MetricCard } from "@/components/common/MetricCard";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppointmentStatusValue, getAppointmentStatusLabel, getAppointmentStatusValue } from "@/constants/appointment-status";
import { NewAppointmentSheet } from "@/features/appointments/NewAppointmentSheet";
import { useMyAppointments } from "@/hooks/useAppointments";
import { type ApiRecord } from "@/lib/api-utils";
import { useAuthStore } from "@/store/auth.store";

function value(record: ApiRecord | undefined, keys: string[], fallback = "—") {
  if (!record) return fallback;
  for (const key of keys) {
    const current = record[key];
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  return fallback;
}

function appointmentDate(appointment: ApiRecord) {
  return value(appointment, ["startDate", "StartDate", "date", "appointmentDate", "Date", "AppointmentDate"], new Date().toISOString()).substring(0, 10);
}

function appointmentTime(appointment: ApiRecord) {
  const start = value(appointment, ["startDate", "StartDate"], "");
  if (start.includes("T")) return start.split("T")[1]?.substring(0, 5) || "—";
  return value(appointment, ["time", "appointmentTime", "Time", "AppointmentTime"], "—").substring(0, 5);
}

function appointmentEndTime(appointment: ApiRecord) {
  const end = value(appointment, ["endDate", "EndDate"], "");
  if (end.includes("T")) return end.split("T")[1]?.substring(0, 5) || "—";
  return "—";
}

export function DoctorDashboard() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const fullName = useAuthStore((state) => state.user?.fullName ?? "Doctor");
  const appointmentsQuery = useMyAppointments();
  const appointments = appointmentsQuery.data ?? [];
  const todayString = new Date().toISOString().substring(0, 10);
  const todayAppointments = appointments.filter((item) => appointmentDate(item) === todayString);
  const firstAppointment = todayAppointments[0] ?? appointments[0];

  const metrics = useMemo(() => {
    const pending = appointments.filter((item) => getAppointmentStatusValue(value(item, ["status", "Status"])) === AppointmentStatusValue.Pending);
    const completed = appointments.filter((item) => getAppointmentStatusValue(value(item, ["status", "Status"])) === AppointmentStatusValue.Completed);
    return [
      { label: "Today's Appointments", value: todayAppointments.length, icon: CalendarDays, trend: { value: `${appointments.length} total`, direction: "neutral" as const, label: "from /api/medical-appointments/doctor/{id}" }, sparkline: [], tone: "blue" as const },
      { label: "Pending Reviews", value: pending.length, icon: FileCheck2, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "purple" as const },
      { label: "Completed", value: completed.length, icon: CalendarDays, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "teal" as const },
      { label: "Availability", value: appointments.length ? "Busy" : "Open", icon: Clock, trend: { value: "Based on schedule", direction: "neutral" as const, label: "" }, sparkline: [], tone: "orange" as const }
    ];
  }, [appointments, todayAppointments.length]);

  if (appointmentsQuery.isLoading) return <LoadingState message="Loading doctor dashboard from backend..." />;
  if (appointmentsQuery.isError) return <ErrorState title="Could not load doctor dashboard" message="Verify GET /api/medical-appointments/doctor/{doctorId}, JWT, patients/{id}, and medical-procedures/{id}." />;

  return (
    <div>
      <PageHeader title={`Good morning, ${fullName} 👋`} description="Here's your doctor-specific appointment schedule with patient and procedure names loaded from the backend." actions={<Button variant="outline" onClick={() => appointmentsQuery.refetch()}><CalendarDays className="h-4 w-4" /> Refresh</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Medical Appointments</CardTitle>
            <div className="flex gap-2"><Button variant="outline" size="sm">Doctor Endpoint</Button><Button size="sm" onClick={() => setSheetOpen(true)}><Plus className="h-4 w-4" /> New Appointment</Button></div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-2">Time</th><th>Code</th><th>Patient</th><th>Procedure</th><th>Status</th><th /></tr></thead>
                <tbody className="divide-y divide-border">
                  {(todayAppointments.length ? todayAppointments : appointments).map((appointment, index) => (
                    <tr key={String(appointment.id ?? appointment.appointmentId ?? index)}><td className="py-4 font-semibold">{appointmentTime(appointment)} - {appointmentEndTime(appointment)}</td><td>{value(appointment, ["appointmentCode", "AppointmentCode"])}</td><td>{value(appointment, ["patientName", "PatientName", "patientId", "PatientId"])}</td><td>{value(appointment, ["procedureName", "ProcedureName", "name", "Name", "procedureId", "ProcedureId"])}</td><td><StatusBadge status={getAppointmentStatusLabel(value(appointment, ["status", "Status"], "1"))} /></td><td className="font-bold">•••</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between"><CardTitle>Upcoming Appointment</CardTitle><button className="text-sm font-semibold text-primary">Live</button></CardHeader>
            <CardContent>
              {firstAppointment ? <><div className="flex items-start justify-between"><div><p className="font-bold">{value(firstAppointment, ["appointmentCode", "AppointmentCode"])}</p><p className="text-sm text-muted-foreground">{appointmentDate(firstAppointment)}</p></div><StatusBadge status={getAppointmentStatusLabel(value(firstAppointment, ["status", "Status"], "1"))} /></div><div className="mt-5 space-y-2 text-sm"><p>Time: <b>{appointmentTime(firstAppointment)} - {appointmentEndTime(firstAppointment)}</b></p><p>Procedure: <b>{value(firstAppointment, ["procedureName", "ProcedureName", "name", "Name", "procedureId", "ProcedureId"])}</b></p><p>Patient: {value(firstAppointment, ["patientName", "PatientName", "patientId", "PatientId"])}</p></div></> : <p className="text-sm text-muted-foreground">No upcoming appointment returned.</p>}
            </CardContent>
          </Card>
          <AppointmentTimeline appointments={(todayAppointments.length ? todayAppointments : appointments).slice(0, 3)} title="Today's Agenda" />
        </div>
      </div>
      <NewAppointmentSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  );
}
