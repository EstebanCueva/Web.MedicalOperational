"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { CalendarDays, Filter, MoreVertical, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { AppointmentTimeline } from "@/components/common/AppointmentTimeline";
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog";
import { APPOINTMENT_STATUS_OPTIONS, AppointmentStatusValue, getAppointmentStatusLabel, getAppointmentStatusValue } from "@/constants/appointment-status";
import { DataTable } from "@/components/common/DataTable";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { MetricCard } from "@/components/common/MetricCard";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAppointments, useDeleteAppointment } from "@/hooks/useAppointments";
import { useAuthStore } from "@/store/auth.store";
import { getRecordId, type ApiRecord } from "@/lib/api-utils";
import type { Appointment } from "@/types/appointment";
import { NewAppointmentSheet } from "./NewAppointmentSheet";

function value(record: ApiRecord, keys: string[], fallback = "—") {
  for (const key of keys) {
    const current = record[key];
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  return fallback;
}

function getStartDate(appointment: Appointment) {
  return value(appointment, ["startDate", "StartDate", "date", "appointmentDate", "Date", "AppointmentDate"], new Date().toISOString());
}

function getEndDate(appointment: Appointment) {
  return value(appointment, ["endDate", "EndDate"], "");
}

function getAppointmentDate(appointment: Appointment) {
  return getStartDate(appointment).substring(0, 10);
}

function getAppointmentTime(appointment: Appointment) {
  const start = getStartDate(appointment);
  if (start.includes("T")) return start.split("T")[1]?.substring(0, 5) ?? "—";
  return value(appointment, ["time", "appointmentTime", "Time", "AppointmentTime"], "—").substring(0, 5);
}

function getAppointmentEndTime(appointment: Appointment) {
  const end = getEndDate(appointment);
  if (!end) return "—";
  if (end.includes("T")) return end.split("T")[1]?.substring(0, 5) ?? "—";
  return end.substring(0, 5);
}

export function AppointmentsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | undefined>();
  const appointmentsQuery = useAppointments();
  const deleteMutation = useDeleteAppointment();
  const role = useAuthStore((state) => state.user?.role);
  const doctorId = useAuthStore((state) => state.user?.doctorId);
  const isDoctorView = role === "Doctor";

  const data = appointmentsQuery.data ?? [];
  const todayString = new Date().toISOString().substring(0, 10);
  const filtered = useMemo(() => {
    const term = query.toLowerCase();
    return data.filter((item) => {
      const searchable = [
        "appointmentCode", "AppointmentCode", "patientName", "PatientName", "patientId", "PatientId",
        "procedureName", "ProcedureName", "procedureCode", "ProcedureCode", "procedureId", "ProcedureId", "status", "Status"
      ].map((key) => item[key]).join(" ").toLowerCase();
      const matchesQuery = !term || searchable.includes(term);
      const currentStatus = getAppointmentStatusValue(value(item, ["status", "Status"], "1"));
      const matchesStatus = !status || currentStatus === getAppointmentStatusValue(status);
      return matchesQuery && matchesStatus;
    });
  }, [data, query, status]);

  function openCreate() {
    setEditingAppointment(undefined);
    setSheetOpen(true);
  }

  function openEdit(appointment: Appointment) {
    setEditingAppointment(appointment);
    setSheetOpen(true);
  }

  async function remove(appointment: Appointment) {
    if (!getRecordId(appointment)) return;
    await deleteMutation.mutateAsync(appointment);
  }

  const columns = useMemo<ColumnDef<Appointment>[]>(() => [
    { id: "appointmentCode", header: "Code", cell: ({ row }) => <span className="font-semibold">{value(row.original, ["appointmentCode", "AppointmentCode"])}</span> },
    { id: "time", header: "Time", cell: ({ row }) => <span className="font-bold">{getAppointmentTime(row.original)} - {getAppointmentEndTime(row.original)}</span> },
    { id: "patient", header: "Patient", cell: ({ row }) => <span>{value(row.original, ["patientName", "PatientName", "patientFullName", "PatientFullName", "patientId", "PatientId"])}</span> },
    { id: "procedure", header: "Procedure", cell: ({ row }) => <span>{value(row.original, ["procedureName", "ProcedureName", "name", "Name", "procedureCode", "ProcedureCode", "procedureId", "ProcedureId"])}</span> },
    { id: "date", header: "Date", cell: ({ row }) => <span>{getAppointmentDate(row.original)}</span> },
    { id: "status", header: "Status", cell: ({ row }) => <StatusBadge status={getAppointmentStatusLabel(value(row.original, ["status", "Status"], "1"))} /> },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2 text-muted-foreground">
          <Button size="icon" variant="ghost" onClick={() => openEdit(row.original)}><Pencil className="h-4 w-4" /></Button>
          <ConfirmActionDialog
            trigger={<Button size="icon" variant="ghost"><Trash2 className="h-4 w-4 text-red-500" /></Button>}
            title="Delete medical appointment?"
            description="This will remove the selected medical appointment from your backend."
            confirmLabel="Delete"
            destructive
            loading={deleteMutation.isPending}
            onConfirm={() => remove(row.original)}
          />
          <MoreVertical className="h-4 w-4" />
        </div>
      )
    }
  ], []);

  const metrics = useMemo(() => {
    const today = data.filter((item) => getAppointmentDate(item) === todayString);
    const pending = data.filter((item) => getAppointmentStatusValue(value(item, ["status", "Status"])) === AppointmentStatusValue.Pending);
    const scheduled = data.filter((item) => getAppointmentStatusValue(value(item, ["status", "Status"])) === AppointmentStatusValue.Scheduled);
    const cancelled = data.filter((item) => getAppointmentStatusValue(value(item, ["status", "Status"])) === AppointmentStatusValue.Cancelled);
    return [
      { label: "Today's Appointments", value: today.length, icon: CalendarDays, trend: { value: `${data.length} total`, direction: "neutral" as const, label: "from /api/medical-appointments" }, sparkline: [], tone: "blue" as const },
      { label: "Scheduled", value: scheduled.length, icon: CalendarDays, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "teal" as const },
      { label: "Pending", value: pending.length, icon: CalendarDays, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "orange" as const },
      { label: "Cancelled", value: cancelled.length, icon: CalendarDays, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "red" as const }
    ];
  }, [data, todayString]);

  if (appointmentsQuery.isLoading) return <LoadingState message="Loading medical appointments from backend..." />;
  if (appointmentsQuery.isError) return <ErrorState title="Could not load medical appointments" message="Verify GET /api/medical-appointments, JWT, CORS and backend availability." />;

  return (
    <div>
      <PageHeader
        title={isDoctorView ? "My Appointments" : "Appointments"}
        description={isDoctorView
          ? `Showing appointments from /api/medical-appointments/doctor/${doctorId ?? "{doctorId}"} with patient and procedure names resolved.`
          : "Schedule, manage, and monitor real medical appointments from your backend."}
        actions={<><Button variant="outline" onClick={() => appointmentsQuery.refetch()}><RefreshCw className="h-4 w-4" /> Refresh</Button><Button onClick={openCreate}><Plus className="h-4 w-4" /> New Appointment</Button></>}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div>
          <Card className="mb-4 p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_180px_100px]">
              <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-10" placeholder="Search by code, patient, procedure, status..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
              <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[{ label: "All Status", value: "" }, ...APPOINTMENT_STATUS_OPTIONS.map((item) => ({ ...item }))]} />
              <Button variant="outline"><Filter className="h-4 w-4" /> Filters</Button>
            </div>
          </Card>
          <DataTable columns={columns} data={filtered} pageSize={8} />
        </div>
        <AppointmentTimeline appointments={filtered.slice(0, 8)} />
      </div>
      <NewAppointmentSheet open={sheetOpen} onOpenChange={setSheetOpen} appointment={editingAppointment} />
    </div>
  );
}
