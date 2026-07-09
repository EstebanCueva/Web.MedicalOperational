"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertCircle, CalendarDays, Clock3, RefreshCw, Search, XCircle } from "lucide-react";
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog";
import { DataTable } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getAppointmentStatusLabel, getAppointmentStatusValue, AppointmentStatusValue } from "@/constants/appointment-status";
import { useAppointments } from "@/hooks/useAppointments";
import {
  useCancelClientAppointment,
  useClientAppointmentAvailability,
  useScheduleClientAppointment
} from "@/hooks/useClientAppointments";
import { buildSelectOptions, getRecordId, type ApiRecord } from "@/lib/api-utils";
import { doctorsService } from "@/services/doctors.service";
import { patientsService } from "@/services/patients.service";
import { proceduresService } from "@/services/procedures.service";
import type { Appointment } from "@/types/appointment";
import type {
  ClientAppointmentAvailabilityRequest,
  ClientAppointmentAvailabilitySlot
} from "@/types/clientAppointment";

type AvailabilityFormValues = {
  patientId: string;
  doctorId: string;
  procedureId: string;
  requestedDate: string;
  preferredStartTime: string;
  preferredEndTime: string;
};

function pickValue(record: ApiRecord | undefined, keys: string[], fallback = "—") {
  if (!record) return fallback;
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return String(value);
  }
  return fallback;
}

function formatDateTime(value: string | undefined) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString();
}

function formatDate(value: string | undefined) {
  if (!value) return "—";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString();
}

function getAppointmentStart(appointment: Appointment) {
  return pickValue(appointment, ["startDate", "StartDate", "appointmentDate", "AppointmentDate"], "");
}

function getRelevantAppointments(appointments: Appointment[], filters: AvailabilityFormValues) {
  const patientId = filters.patientId;
  const doctorId = filters.doctorId;
  const procedureId = filters.procedureId;

  return [...appointments]
    .filter((appointment) => {
      if (patientId && pickValue(appointment, ["patientId", "PatientId"], "") !== patientId) return false;
      if (doctorId && pickValue(appointment, ["doctorId", "DoctorId"], "") !== doctorId) return false;
      if (procedureId && pickValue(appointment, ["procedureId", "ProcedureId"], "") !== procedureId) return false;
      return true;
    })
    .sort((a, b) => getAppointmentStart(b).localeCompare(getAppointmentStart(a)));
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function toAvailabilityPayload(values: AvailabilityFormValues): ClientAppointmentAvailabilityRequest {
  return {
    patientId: Number(values.patientId),
    doctorId: Number(values.doctorId),
    procedureId: Number(values.procedureId),
    requestedDate: values.requestedDate,
    preferredStartTime: values.preferredStartTime,
    preferredEndTime: values.preferredEndTime
  };
}

export function ClientAppointmentsPage() {
  const [search, setSearch] = useState("");
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<ClientAppointmentAvailabilitySlot | null>(null);
  const [scheduleNotes, setScheduleNotes] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null);

  const form = useForm<AvailabilityFormValues>({
    defaultValues: {
      patientId: "",
      doctorId: "",
      procedureId: "",
      requestedDate: today(),
      preferredStartTime: "08:00",
      preferredEndTime: "12:00"
    }
  });

  const patientsQuery = useQuery({ queryKey: ["patients", "client-appointments"], queryFn: patientsService.getAll });
  const doctorsQuery = useQuery({ queryKey: ["doctors", "client-appointments"], queryFn: doctorsService.getAll });
  const proceduresQuery = useQuery({ queryKey: ["procedures", "client-appointments"], queryFn: proceduresService.getAll });
  const appointmentsQuery = useAppointments();
  const availabilityMutation = useClientAppointmentAvailability();
  const scheduleMutation = useScheduleClientAppointment();
  const cancelMutation = useCancelClientAppointment();

  const watchedValues = form.watch();

  const patientOptions = useMemo(
    () => buildSelectOptions(patientsQuery.data ?? [], ["patientCode", "PatientCode", "fullName", "FullName", "name", "Name"], "Patient"),
    [patientsQuery.data]
  );
  const doctorOptions = useMemo(
    () => buildSelectOptions(doctorsQuery.data ?? [], ["doctorCode", "DoctorCode", "fullName", "FullName", "name", "Name"], "Doctor"),
    [doctorsQuery.data]
  );
  const procedureOptions = useMemo(
    () => buildSelectOptions(proceduresQuery.data ?? [], ["procedureCode", "ProcedureCode", "procedureName", "ProcedureName", "name", "Name"], "Procedure"),
    [proceduresQuery.data]
  );

  const relevantAppointments = useMemo(() => {
    const rows = getRelevantAppointments(appointmentsQuery.data ?? [], watchedValues);
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((appointment) => [
      pickValue(appointment, ["appointmentCode", "AppointmentCode"], ""),
      pickValue(appointment, ["patientName", "PatientName", "patientId", "PatientId"], ""),
      pickValue(appointment, ["doctorName", "DoctorName", "doctorId", "DoctorId"], ""),
      pickValue(appointment, ["procedureName", "ProcedureName", "procedureId", "ProcedureId"], ""),
      getAppointmentStatusLabel(pickValue(appointment, ["status", "Status"], ""))
    ].join(" ").toLowerCase().includes(query));
  }, [appointmentsQuery.data, search, watchedValues]);

  const columns = useMemo<ColumnDef<Appointment>[]>(() => [
    {
      id: "appointment",
      header: "Appointment",
      cell: ({ row }) => (
        <div>
          <p className="font-semibold">{pickValue(row.original, ["appointmentCode", "AppointmentCode"])} </p>
          <p className="text-xs text-muted-foreground">{pickValue(row.original, ["patientName", "PatientName", "patientId", "PatientId"])}</p>
        </div>
      )
    },
    {
      id: "doctor",
      header: "Doctor / Procedure",
      cell: ({ row }) => (
        <div>
          <p>{pickValue(row.original, ["doctorName", "DoctorName", "doctorId", "DoctorId"])}</p>
          <p className="text-xs text-muted-foreground">{pickValue(row.original, ["procedureName", "ProcedureName", "procedureId", "ProcedureId"])}</p>
        </div>
      )
    },
    {
      id: "schedule",
      header: "Schedule",
      cell: ({ row }) => (
        <div>
          <p>{formatDateTime(getAppointmentStart(row.original))}</p>
          <p className="text-xs text-muted-foreground">{pickValue(row.original, ["roomName", "RoomName", "roomId", "RoomId"])}</p>
        </div>
      )
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={getAppointmentStatusLabel(pickValue(row.original, ["status", "Status"], ""))} />
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const statusValue = getAppointmentStatusValue(pickValue(row.original, ["status", "Status"], ""));
        const disabled = statusValue === AppointmentStatusValue.Cancelled;

        return (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => {
              setAppointmentToCancel(row.original);
              setCancelReason("");
              setCancelDialogOpen(true);
            }}
          >
            <XCircle className="h-4 w-4" />
            Cancel
          </Button>
        );
      }
    }
  ], []);

  async function checkAvailability(values: AvailabilityFormValues) {
    await availabilityMutation.mutateAsync(toAvailabilityPayload(values));
  }

  async function scheduleSelectedSlot() {
    if (!selectedSlot) return;

    const values = form.getValues();
    if (!selectedSlot.roomId) return;

    try {
      await scheduleMutation.mutateAsync({
        patientId: Number(values.patientId),
        doctorId: selectedSlot.doctorId ?? Number(values.doctorId),
        procedureId: selectedSlot.procedureId ?? Number(values.procedureId),
        roomId: selectedSlot.roomId,
        startDate: selectedSlot.startDate,
        endDate: selectedSlot.endDate,
        notes: scheduleNotes.trim() || undefined
      });
      setScheduleDialogOpen(false);
      setSelectedSlot(null);
      setScheduleNotes("");
      await availabilityMutation.mutateAsync(toAvailabilityPayload(values));
    } catch (error) {
      const suggestions = Array.isArray((error as { suggestions?: string[] }).suggestions)
        ? (error as { suggestions?: string[] }).suggestions ?? []
        : [];

      if (suggestions.length) {
        await checkAvailability(values);
      }
    }
  }

  if (patientsQuery.isLoading || doctorsQuery.isLoading || proceduresQuery.isLoading || appointmentsQuery.isLoading) {
    return <LoadingState message="Loading appointment references and current schedule..." />;
  }

  if (patientsQuery.isError || doctorsQuery.isError || proceduresQuery.isError || appointmentsQuery.isError) {
    return (
      <ErrorState
        title="Could not load appointment workspace"
        message="Verify patients, doctors, procedures and appointment endpoints are available for the Receptionist flow."
        onRetry={() => {
          void patientsQuery.refetch();
          void doctorsQuery.refetch();
          void proceduresQuery.refetch();
          void appointmentsQuery.refetch();
        }}
      />
    );
  }

  const suggestions = Array.isArray((scheduleMutation.error as { suggestions?: string[] } | null)?.suggestions)
    ? (scheduleMutation.error as { suggestions?: string[] }).suggestions ?? []
    : [];

  async function confirmCancellation() {
    if (!appointmentToCancel) return;

    const appointmentId = getRecordId(appointmentToCancel);
    const patientId = Number(pickValue(appointmentToCancel, ["patientId", "PatientId"], "0"));
    if (!appointmentId || !patientId) return;

    await cancelMutation.mutateAsync({
      appointmentId,
      payload: {
        patientId,
        cancellationReason: cancelReason.trim(),
        requestedAt: new Date().toISOString()
      }
    });
    setCancelDialogOpen(false);
    setAppointmentToCancel(null);
    setCancelReason("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Appointments"
        description="Receptionist can validate availability, confirm a slot, and cancel appointments using the current authenticated session without introducing a new client login."
        actions={
          <Button variant="outline" onClick={() => {
            void appointmentsQuery.refetch();
            availabilityMutation.reset();
          }}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <Card className="p-5">
          <div className="mb-4">
            <h2 className="text-lg font-bold">Availability Search</h2>
            <p className="text-sm text-muted-foreground">Use the patient manually selected by Receptionist to query backend slot availability.</p>
          </div>

          <form className="space-y-4" onSubmit={form.handleSubmit(checkAvailability)}>
            <div className="space-y-2">
              <Label>Patient *</Label>
              <Select placeholder="Select patient..." options={patientOptions} {...form.register("patientId", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Doctor *</Label>
              <Select placeholder="Select doctor..." options={doctorOptions} {...form.register("doctorId", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Procedure *</Label>
              <Select placeholder="Select procedure..." options={procedureOptions} {...form.register("procedureId", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Requested date *</Label>
              <Input type="date" {...form.register("requestedDate", { required: true })} />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Preferred start *</Label>
                <Input type="time" {...form.register("preferredStartTime", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label>Preferred end *</Label>
                <Input type="time" {...form.register("preferredEndTime", { required: true })} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={availabilityMutation.isPending}>
              {availabilityMutation.isPending ? "Checking..." : "Check availability"}
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Available Slots</h2>
                <p className="text-sm text-muted-foreground">
                  {availabilityMutation.data?.message ?? "Search availability to receive doctor, procedure and room-aware scheduling options."}
                </p>
              </div>
              {availabilityMutation.data?.doctorName || availabilityMutation.data?.procedureName ? (
                <div className="text-right text-xs text-muted-foreground">
                  <p>{availabilityMutation.data?.doctorName ?? "—"}</p>
                  <p>{availabilityMutation.data?.procedureName ?? "—"}</p>
                </div>
              ) : null}
            </div>

            {scheduleMutation.isError && suggestions.length ? (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4" />
                  Scheduling conflict
                </div>
                <p className="mt-1">{scheduleMutation.error?.message}</p>
                <ul className="mt-2 list-disc pl-5">
                  {suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
                </ul>
              </div>
            ) : null}

            {availabilityMutation.isError ? (
              <div className="mt-4">
                <ErrorState title="Availability request failed" message={availabilityMutation.error?.message ?? "The backend did not return availability."} />
              </div>
            ) : null}

            {availabilityMutation.data && availabilityMutation.data.slots.length > 0 ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {availabilityMutation.data.slots.map((slot, index) => (
                  <Card key={`${slot.startDate}-${slot.roomId ?? index}`} className="border-dashed p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">{slot.roomName ?? "Room pending"}</p>
                        <p className="text-sm text-muted-foreground">{slot.doctorName ?? availabilityMutation.data?.doctorName ?? "Doctor pending"}</p>
                      </div>
                      <StatusBadge status="Available" />
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-slate-700">
                      <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-muted-foreground" /> {formatDate(slot.startDate.split("T")[0])}</p>
                      <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-muted-foreground" /> {formatDateTime(slot.startDate)} - {formatDateTime(slot.endDate)}</p>
                      <p>{slot.procedureName ?? availabilityMutation.data?.procedureName ?? "Procedure pending"}</p>
                      {slot.message ? <p className="text-xs text-muted-foreground">{slot.message}</p> : null}
                    </div>
                    <Button
                      type="button"
                      className="mt-4 w-full"
                      disabled={!slot.roomId}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setScheduleNotes("");
                        setScheduleDialogOpen(true);
                      }}
                    >
                      Schedule this slot
                    </Button>
                  </Card>
                ))}
              </div>
            ) : availabilityMutation.data ? (
              <div className="mt-4">
                <EmptyState
                  title="No available slots"
                  description="The backend responded successfully but did not return free slots for the selected patient, doctor and procedure."
                  icon={CalendarDays}
                />
              </div>
            ) : (
              <div className="mt-4">
                <EmptyState
                  title="Search required"
                  description="Run the availability form to populate this section with backend-driven slots."
                  icon={Search}
                />
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-bold">Relevant Appointments</h2>
                <p className="text-sm text-muted-foreground">Keeps visible the appointments related to the selected patient, doctor or procedure so cancellation updates stay traceable.</p>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search appointment..." />
              </div>
            </div>

            <div className="mt-4">
              {relevantAppointments.length ? (
                <DataTable columns={columns} data={relevantAppointments} pageSize={6} />
              ) : (
                <EmptyState
                  title="No matching appointments"
                  description="Adjust the selected patient, doctor or procedure to view the most relevant appointments for this scheduling flow."
                />
              )}
            </div>
          </Card>
        </div>
      </div>

      <ConfirmActionDialog
        trigger={<span />}
        open={scheduleDialogOpen}
        onOpenChange={(open) => {
          setScheduleDialogOpen(open);
          if (!open && !scheduleMutation.isPending) {
            setSelectedSlot(null);
            setScheduleNotes("");
          }
        }}
        title="Confirm appointment scheduling?"
        description="The selected slot will be sent to POST /api/client-appointments/schedule using the Receptionist session."
        confirmLabel="Confirm schedule"
        loading={scheduleMutation.isPending}
        onConfirm={scheduleSelectedSlot}
      >
        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-50 p-3 text-sm">
            <p><span className="font-semibold">Room:</span> {selectedSlot?.roomName ?? "—"}</p>
            <p><span className="font-semibold">Start:</span> {formatDateTime(selectedSlot?.startDate)}</p>
            <p><span className="font-semibold">End:</span> {formatDateTime(selectedSlot?.endDate)}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="schedule-notes">Notes</Label>
            <Textarea
              id="schedule-notes"
              value={scheduleNotes}
              onChange={(event) => setScheduleNotes(event.target.value)}
              placeholder="Paciente solicita confirmacion por correo."
            />
          </div>
        </div>
      </ConfirmActionDialog>

      <ConfirmActionDialog
        trigger={<span />}
        open={cancelDialogOpen}
        onOpenChange={(open) => {
          setCancelDialogOpen(open);
          if (!open && !cancelMutation.isPending) {
            setAppointmentToCancel(null);
            setCancelReason("");
          }
        }}
        title="Cancel appointment?"
        description="The appointment will remain visible, but its status should change to Cancelled after the backend confirms the request."
        confirmLabel="Cancel appointment"
        destructive
        loading={cancelMutation.isPending}
        confirmDisabled={!cancelReason.trim()}
        onConfirm={confirmCancellation}
      >
        <div className="space-y-2">
          <Label htmlFor="cancel-reason">Cancellation reason *</Label>
          <Textarea
            id="cancel-reason"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            placeholder="Explain why the patient will not attend."
          />
        </div>
      </ConfirmActionDialog>
    </div>
  );
}
