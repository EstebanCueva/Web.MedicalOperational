import type { ApiRecord } from "@/lib/api-utils";

export interface ClientAppointmentAvailabilityRequest extends ApiRecord {
  patientId: number;
  doctorId: number;
  procedureId: number;
  requestedDate: string;
  preferredStartTime: string;
  preferredEndTime: string;
}

export interface ClientAppointmentAvailabilitySlot extends ApiRecord {
  roomId?: number;
  roomName?: string;
  doctorId?: number;
  doctorName?: string;
  procedureId?: number;
  procedureName?: string;
  startDate: string;
  endDate: string;
  message?: string;
}

export interface ClientAppointmentAvailabilityResponse extends ApiRecord {
  patientId?: number;
  doctorId?: number;
  doctorName?: string;
  procedureId?: number;
  procedureName?: string;
  message?: string;
  slots: ClientAppointmentAvailabilitySlot[];
  suggestions?: string[];
}

export interface ClientAppointmentScheduleRequest extends ApiRecord {
  patientId: number;
  doctorId: number;
  procedureId: number;
  roomId: number;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface ClientAppointmentCancelRequest extends ApiRecord {
  patientId: number;
  cancellationReason: string;
  requestedAt: string;
}

export interface ClientAppointmentConflict {
  message: string;
  suggestions: string[];
}
