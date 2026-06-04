import type { ApiRecord } from "@/lib/api-utils";
import type { AppointmentStatusValue } from "@/constants/appointment-status";

export type AppointmentStatus = AppointmentStatusValue | 1 | 2 | 3 | 4 | "Pending" | "Scheduled" | "Completed" | "Cancelled" | "Active" | string;

export interface Appointment extends ApiRecord {
  id?: string | number;
  appointmentId?: string | number;
  appointmentCode?: string;
  patientId?: string | number;
  patientName?: string;
  patientCode?: string;
  doctorId?: string | number;
  doctorName?: string;
  doctorCode?: string;
  roomId?: string | number;
  roomName?: string;
  roomCode?: string;
  procedureId?: string | number;
  procedureCode?: string;
  procedureName?: string;
  startDate?: string;
  endDate?: string;
  status?: AppointmentStatus;
}

export interface CreateAppointmentRequest extends ApiRecord {
  appointmentCode: string;
  patientId: number;
  procedureId: number;
  startDate: string;
  endDate: string;
  status: AppointmentStatusValue | number;
  doctorId?: number;
  roomId?: number;
}
