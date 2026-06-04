export enum AppointmentStatusValue {
  Pending = 1,
  Scheduled = 2,
  Completed = 3,
  Cancelled = 4
}

export const APPOINTMENT_STATUS_OPTIONS = [
  { label: "Pending", value: String(AppointmentStatusValue.Pending) },
  { label: "Scheduled", value: String(AppointmentStatusValue.Scheduled) },
  { label: "Completed", value: String(AppointmentStatusValue.Completed) },
  { label: "Cancelled", value: String(AppointmentStatusValue.Cancelled) }
] as const;

export function getAppointmentStatusValue(status: unknown): AppointmentStatusValue {
  if (typeof status === "number") {
    if (status === AppointmentStatusValue.Scheduled) return AppointmentStatusValue.Scheduled;
    if (status === AppointmentStatusValue.Completed) return AppointmentStatusValue.Completed;
    if (status === AppointmentStatusValue.Cancelled) return AppointmentStatusValue.Cancelled;
    return AppointmentStatusValue.Pending;
  }

  const normalized = String(status ?? "").trim().toLowerCase();

  if (normalized === "2" || normalized === "scheduled" || normalized === "active") return AppointmentStatusValue.Scheduled;
  if (normalized === "3" || normalized === "completed" || normalized === "complete") return AppointmentStatusValue.Completed;
  if (normalized === "4" || normalized === "cancelled" || normalized === "canceled" || normalized === "cancel") return AppointmentStatusValue.Cancelled;

  return AppointmentStatusValue.Pending;
}

export function getAppointmentStatusLabel(status: unknown): string {
  const value = getAppointmentStatusValue(status);
  if (value === AppointmentStatusValue.Scheduled) return "Scheduled";
  if (value === AppointmentStatusValue.Completed) return "Completed";
  if (value === AppointmentStatusValue.Cancelled) return "Cancelled";
  return "Pending";
}

export function isAppointmentStatus(status: unknown): boolean {
  const normalized = String(status ?? "").trim().toLowerCase();
  return ["1", "2", "3", "4", "pending", "scheduled", "active", "completed", "complete", "cancelled", "canceled", "cancel"].includes(normalized);
}
