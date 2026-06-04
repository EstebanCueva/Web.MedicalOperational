import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatValue, getRecordId, type ApiRecord } from "@/lib/api-utils";
import type { Appointment } from "@/types/appointment";
import { StatusBadge } from "./StatusBadge";

function value(record: ApiRecord, keys: string[], fallback = "—") {
  for (const key of keys) {
    const current = record[key];
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  return fallback;
}

function startTime(appointment: Appointment) {
  const start = value(appointment, ["startDate", "StartDate"], "");
  if (start.includes("T")) return start.split("T")[1]?.substring(0, 5) || "—";
  return value(appointment, ["time", "appointmentTime", "Time", "AppointmentTime"], "—").substring(0, 5);
}

export function AppointmentTimeline({ appointments, title = "Today's Schedule" }: { appointments: Appointment[]; title?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-0">
          {appointments.length ? appointments.slice(0, 6).map((appointment, index) => (
            <div key={String(getRecordId(appointment) || index)} className="grid grid-cols-[72px_1fr] gap-4 border-b border-border py-4 last:border-none">
              <span className="text-sm font-semibold text-slate-700">{startTime(appointment)}</span>
              <div className="relative border-l border-blue-100 pl-5">
                <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-blue-50" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">{value(appointment, ["appointmentCode", "AppointmentCode"])}</p>
                    <p className="mt-1 text-sm text-slate-700">{value(appointment, ["procedureName", "ProcedureName", "name", "Name", "procedureId", "ProcedureId"])}</p>
                    <p className="text-xs text-muted-foreground">Patient: {formatValue(value(appointment, ["patientName", "PatientName", "patientId", "PatientId"]))}</p>
                  </div>
                  <StatusBadge status={value(appointment, ["status", "Status"], "Pending")} />
                </div>
              </div>
            </div>
          )) : <p className="rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">No appointments returned by the backend.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
