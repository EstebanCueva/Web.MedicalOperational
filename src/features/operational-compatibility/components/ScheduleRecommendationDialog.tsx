"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CalendarCheck2, CalendarDays, DoorOpen, Loader2, Stethoscope, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatValue, type ApiRecord } from "@/lib/api-utils";

function pick(record: ApiRecord, keys: string[], fallback = "—") {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return formatValue(value);
  }
  return fallback;
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}

interface ScheduleRecommendationDialogProps {
  item: ApiRecord;
  disabled?: boolean;
  loading?: boolean;
  onConfirm: () => Promise<void> | void;
}

export function ScheduleRecommendationDialog({ item, disabled, loading, onConfirm }: ScheduleRecommendationDialogProps) {
  const [open, setOpen] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);
  const isLoading = loading || internalLoading;

  async function handleConfirm() {
    try {
      setInternalLoading(true);
      await onConfirm();
      setOpen(false);
    } finally {
      setInternalLoading(false);
    }
  }

  const patientName = pick(item, ["patientName", "PatientName", "patientFullName", "PatientFullName", "patient", "Patient"]);
  const procedureName = pick(item, ["procedureName", "ProcedureName", "procedureCode", "ProcedureCode", "procedure", "Procedure"]);
  const doctorName = pick(item, ["doctorName", "DoctorName", "recommendedDoctorName", "RecommendedDoctorName", "doctor", "Doctor"]);
  const roomName = pick(item, ["roomName", "RoomName", "medicalRoomName", "MedicalRoomName", "recommendedRoomName", "RecommendedRoomName", "room", "Room"]);
  const date = pick(item, ["appointmentDate", "AppointmentDate", "startDate", "StartDate", "analysisDate", "AnalysisDate", "date", "Date"]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button size="sm" disabled={disabled || isLoading} className="rounded-xl">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck2 className="h-4 w-4" />}
          Schedule
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-elevated outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=open]:zoom-in-95"
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <CalendarCheck2 className="h-6 w-6" />
              </div>
              <div>
                <Dialog.Title className="text-xl font-bold text-foreground">Confirm appointment schedule</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                  This will assign the selected appointment to the recommended doctor and room, then change its status to Scheduled.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="shrink-0 rounded-xl">
                <X className="h-4 w-4" />
              </Button>
            </Dialog.Close>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <DetailRow icon={User} label="Patient" value={patientName} />
            <DetailRow icon={Stethoscope} label="Procedure" value={procedureName} />
            <DetailRow icon={Stethoscope} label="Doctor" value={doctorName} />
            <DetailRow icon={DoorOpen} label="Room" value={roomName} />
            <div className="sm:col-span-2">
              <DetailRow icon={CalendarDays} label="Date" value={date} />
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-blue-50 p-4 text-sm text-blue-800">
            The frontend will send <b>Scheduled = 2</b> with the selected doctor and room identifiers to your backend.
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Dialog.Close asChild>
              <Button variant="outline" className="rounded-xl">Cancel</Button>
            </Dialog.Close>
            <Button className="rounded-xl" disabled={isLoading} onClick={() => void handleConfirm()}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck2 className="h-4 w-4" />}
              {isLoading ? "Scheduling..." : "Confirm & Schedule"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
