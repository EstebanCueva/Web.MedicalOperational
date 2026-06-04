import { Badge } from "@/components/ui/badge";
import { getAppointmentStatusLabel, isAppointmentStatus } from "@/constants/appointment-status";

export function StatusBadge({ status }: { status: string | number }) {
  const label = isAppointmentStatus(status) ? getAppointmentStatusLabel(status) : String(status || "—");
  const normalized = label.toLowerCase();
  const variant = normalized.includes("not") || normalized.includes("inactive") || normalized.includes("cancel") || normalized.includes("unavailable")
    ? "destructive"
    : normalized.includes("pending") || normalized.includes("progress") || normalized.includes("low") || normalized.includes("draft")
      ? "warning"
      : normalized.includes("compatible") || normalized.includes("complete") || normalized.includes("scheduled") || normalized.includes("available") || normalized.includes("ready")
        ? "success"
        : "secondary";
  return <Badge variant={variant as never}>{label}</Badge>;
}
