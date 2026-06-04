import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { appointmentsService } from "@/services/appointments.service";
import type { Appointment, CreateAppointmentRequest } from "@/types/appointment";
import { getRecordId } from "@/lib/api-utils";
import { useAuthStore } from "@/store/auth.store";
import { toast } from "sonner";

export function useAppointments() {
  const role = useAuthStore((state) => state.user?.role);
  const doctorId = useAuthStore((state) => state.user?.doctorId);

  return useQuery({
    queryKey: ["appointments", role, doctorId],
    queryFn: () => role === "Doctor"
      ? doctorId
        ? appointmentsService.getAppointmentsForDoctor(doctorId)
        : appointmentsService.getMyAppointments()
      : appointmentsService.getAll()
  });
}

export function useMyAppointments() {
  const doctorId = useAuthStore((state) => state.user?.doctorId);

  return useQuery({
    queryKey: ["my-appointments", doctorId],
    queryFn: () => doctorId
      ? appointmentsService.getAppointmentsForDoctor(doctorId)
      : appointmentsService.getMyAppointments()
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAppointmentRequest) => appointmentsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment created successfully");
    }
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointment, values }: { appointment: Appointment; values: Partial<CreateAppointmentRequest> }) => appointmentsService.update(getRecordId(appointment), values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment updated successfully");
    }
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appointment: Appointment) => appointmentsService.remove(getRecordId(appointment)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment deleted successfully");
    }
  });
}
