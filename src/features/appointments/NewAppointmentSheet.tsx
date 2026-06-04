"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { APPOINTMENT_STATUS_OPTIONS, getAppointmentStatusValue } from "@/constants/appointment-status";
import { useCreateAppointment, useUpdateAppointment } from "@/hooks/useAppointments";
import { buildSelectOptions, getRecordId, type ApiRecord } from "@/lib/api-utils";
import { patientsService } from "@/services/patients.service";
import { proceduresService } from "@/services/procedures.service";
import type { Appointment, CreateAppointmentRequest } from "@/types/appointment";

const schema = z.object({
  appointmentCode: z.string().min(1, "Appointment code is required"),
  patientId: z.string().min(1, "Patient is required"),
  procedureId: z.string().min(1, "Procedure is required"),
  startDate: z.string().min(1, "Start date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endDate: z.string().min(1, "End date is required"),
  endTime: z.string().min(1, "End time is required"),
  status: z.string().min(1, "Status is required")
});

type FormValues = z.infer<typeof schema>;

function pick(record: ApiRecord | undefined, keys: string[], fallback = "") {
  if (!record) return fallback;
  for (const key of keys) {
    const current = record[key];
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  return fallback;
}

function today() {
  return new Date().toISOString().substring(0, 10);
}

function nowCode() {
  const stamp = new Date()
    .toISOString()
    .split("")
    .filter((char) => char >= "0" && char <= "9")
    .join("")
    .slice(0, 14);
  return `APT-${stamp}`;
}

function datePart(value: string | undefined, fallback = today()) {
  return value ? value.substring(0, 10) : fallback;
}

function timePart(value: string | undefined, fallback = "08:00") {
  if (!value) return fallback;
  if (value.includes("T")) return value.split("T")[1]?.substring(0, 5) || fallback;
  return value.substring(0, 5) || fallback;
}

function toIso(date: string, time: string) {
  return `${date}T${time.length === 5 ? `${time}:00` : time}`;
}

function buildPayload(values: FormValues): CreateAppointmentRequest {
  return {
    appointmentCode: values.appointmentCode,
    patientId: Number(values.patientId),
    procedureId: Number(values.procedureId),
    startDate: toIso(values.startDate, values.startTime),
    endDate: toIso(values.endDate, values.endTime),
    status: getAppointmentStatusValue(values.status)
  };
}

export function NewAppointmentSheet({ open, onOpenChange, appointment }: { open: boolean; onOpenChange: (open: boolean) => void; appointment?: Appointment }) {
  const patientsQuery = useQuery({ queryKey: ["patients", "appointment-select"], queryFn: patientsService.getAll });
  const proceduresQuery = useQuery({ queryKey: ["medical-procedures", "appointment-select"], queryFn: proceduresService.getAll });
  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();
  const isEditing = Boolean(appointment);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      appointmentCode: nowCode(),
      patientId: "",
      procedureId: "",
      startDate: today(),
      startTime: "08:00",
      endDate: today(),
      endTime: "08:30",
      status: "1"
    }
  });

  useEffect(() => {
    if (!open) return;
    const start = pick(appointment, ["startDate", "StartDate"], "");
    const end = pick(appointment, ["endDate", "EndDate"], "");
    form.reset({
      appointmentCode: pick(appointment, ["appointmentCode", "AppointmentCode"], nowCode()),
      patientId: pick(appointment, ["patientId", "PatientId"], ""),
      procedureId: pick(appointment, ["procedureId", "ProcedureId"], ""),
      startDate: datePart(start),
      startTime: timePart(start),
      endDate: datePart(end),
      endTime: timePart(end, "08:30"),
      status: String(getAppointmentStatusValue(pick(appointment, ["status", "Status"], "1")))
    });
  }, [appointment, form, open]);

  const patientOptions = useMemo(() => buildSelectOptions(patientsQuery.data ?? [], ["patientCode", "PatientCode", "fullName", "FullName"], "Patient"), [patientsQuery.data]);
  const procedureOptions = useMemo(() => buildSelectOptions(proceduresQuery.data ?? [], ["procedureCode", "ProcedureCode", "name", "Name", "procedureName", "ProcedureName"], "Procedure"), [proceduresQuery.data]);

  async function submit(values: FormValues) {
    const payload = buildPayload(values);
    if (appointment && getRecordId(appointment)) await updateMutation.mutateAsync({ appointment, values: payload });
    else await createMutation.mutateAsync(payload);
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent title={isEditing ? "Edit Medical Appointment" : "New Medical Appointment"}>
        <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
          <div className="space-y-2">
            <Label>Appointment Code *</Label>
            <Input placeholder="APT-20260520-001" {...form.register("appointmentCode")} />
            {form.formState.errors.appointmentCode ? <p className="text-xs text-red-600">{form.formState.errors.appointmentCode.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label>Patient *</Label>
            <Select placeholder="Select patient..." options={patientOptions} {...form.register("patientId")} />
            {form.formState.errors.patientId ? <p className="text-xs text-red-600">{form.formState.errors.patientId.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label>Procedure *</Label>
            <Select placeholder="Select procedure..." options={procedureOptions} {...form.register("procedureId")} />
            {form.formState.errors.procedureId ? <p className="text-xs text-red-600">{form.formState.errors.procedureId.message}</p> : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>Start Date *</Label><Input type="date" {...form.register("startDate")} /></div>
            <div className="space-y-2"><Label>Start Time *</Label><Input type="time" {...form.register("startTime")} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>End Date *</Label><Input type="date" {...form.register("endDate")} /></div>
            <div className="space-y-2"><Label>End Time *</Label><Input type="time" {...form.register("endTime")} /></div>
          </div>
          <div className="space-y-2">
            <Label>Status *</Label>
            <Select options={APPOINTMENT_STATUS_OPTIONS.map((item) => ({ ...item }))} {...form.register("status")} />
          </div>
          <div className="rounded-2xl bg-blue-50 p-3 text-xs leading-5 text-blue-900">
            This form sends the appointment payload with your backend enum values: Pending = 1, Scheduled = 2, Completed = 3, Cancelled = 4.
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : isEditing ? "Save changes" : "Create Appointment"}</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
