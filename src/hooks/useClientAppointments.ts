import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clientAppointmentsService } from "@/services/clientAppointments.service";
import type {
  ClientAppointmentAvailabilityRequest,
  ClientAppointmentCancelRequest,
  ClientAppointmentScheduleRequest
} from "@/types/clientAppointment";

export function useClientAppointmentAvailability() {
  return useMutation({
    mutationFn: (payload: ClientAppointmentAvailabilityRequest) => clientAppointmentsService.getAvailability(payload)
  });
}

export function useScheduleClientAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ClientAppointmentScheduleRequest) => clientAppointmentsService.schedule(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment scheduled successfully");
    }
  });
}

export function useCancelClientAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ appointmentId, payload }: { appointmentId: string | number; payload: ClientAppointmentCancelRequest }) =>
      clientAppointmentsService.cancel(appointmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment cancelled successfully");
    }
  });
}
