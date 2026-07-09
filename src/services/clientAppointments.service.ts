import axios from "axios";
import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { getApiErrorMessage, api } from "@/services/api";
import { unwrapItem, type ApiRecord } from "@/lib/api-utils";
import type { Appointment } from "@/types/appointment";
import type {
  ClientAppointmentAvailabilityRequest,
  ClientAppointmentAvailabilityResponse,
  ClientAppointmentAvailabilitySlot,
  ClientAppointmentCancelRequest,
  ClientAppointmentScheduleRequest
} from "@/types/clientAppointment";

function pickValue(record: ApiRecord | undefined, keys: string[]) {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

function pickString(record: ApiRecord | undefined, keys: string[]) {
  const value = pickValue(record, keys);
  return value === undefined ? undefined : String(value);
}

function pickNumber(record: ApiRecord | undefined, keys: string[]) {
  const value = pickValue(record, keys);
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : undefined;
}

function pickList(record: ApiRecord | undefined, keys: string[]) {
  const value = pickValue(record, keys);
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean);
  if (typeof value === "string") return value.split(/\r?\n|,|;/).map((item) => item.trim()).filter(Boolean);
  return [];
}

function toSlot(record: ApiRecord, fallback: ApiRecord): ClientAppointmentAvailabilitySlot {
  return {
    roomId: pickNumber(record, ["roomId", "RoomId", "medicalRoomId", "MedicalRoomId"]) ?? pickNumber(fallback, ["roomId", "RoomId", "medicalRoomId", "MedicalRoomId"]),
    roomName: pickString(record, ["roomName", "RoomName", "medicalRoomName", "MedicalRoomName"]) ?? pickString(fallback, ["roomName", "RoomName", "medicalRoomName", "MedicalRoomName"]),
    doctorId: pickNumber(record, ["doctorId", "DoctorId"]) ?? pickNumber(fallback, ["doctorId", "DoctorId"]),
    doctorName: pickString(record, ["doctorName", "DoctorName"]) ?? pickString(fallback, ["doctorName", "DoctorName"]),
    procedureId: pickNumber(record, ["procedureId", "ProcedureId"]) ?? pickNumber(fallback, ["procedureId", "ProcedureId"]),
    procedureName: pickString(record, ["procedureName", "ProcedureName"]) ?? pickString(fallback, ["procedureName", "ProcedureName"]),
    startDate: pickString(record, ["startDate", "StartDate", "slotStartDate", "SlotStartDate"]) ?? "",
    endDate: pickString(record, ["endDate", "EndDate", "slotEndDate", "SlotEndDate"]) ?? "",
    message: pickString(record, ["message", "Message"])
  };
}

function getSlotArray(payload: ApiRecord) {
  const candidates = [
    payload.slots,
    payload.availableSlots,
    payload.results,
    payload.availability,
    payload.items
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate as ApiRecord[];
  }

  return [];
}

function extractSuggestions(payload: ApiRecord | undefined) {
  if (!payload) return [];
  const suggestions = [
    ...pickList(payload, ["suggestions", "Suggestions"]),
    ...pickList(payload, ["conflicts", "Conflicts"]),
    ...pickList(payload, ["recommendations", "Recommendations"])
  ];
  return Array.from(new Set(suggestions));
}

function normalizeAvailabilityResponse(payload: unknown): ClientAppointmentAvailabilityResponse {
  const item = unwrapItem<ApiRecord>(payload);
  const slots = getSlotArray(item).map((slot) => toSlot(slot, item)).filter((slot) => slot.startDate && slot.endDate);

  return {
    patientId: pickNumber(item, ["patientId", "PatientId"]),
    doctorId: pickNumber(item, ["doctorId", "DoctorId"]) ?? slots[0]?.doctorId,
    doctorName: pickString(item, ["doctorName", "DoctorName"]) ?? slots[0]?.doctorName,
    procedureId: pickNumber(item, ["procedureId", "ProcedureId"]) ?? slots[0]?.procedureId,
    procedureName: pickString(item, ["procedureName", "ProcedureName"]) ?? slots[0]?.procedureName,
    message: pickString(item, ["message", "Message", "detail", "Detail"]),
    slots,
    suggestions: extractSuggestions(item)
  };
}

function enrichConflict(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const payload = (error.response?.data ?? {}) as ApiRecord;
    const enriched = new Error(getApiErrorMessage(error)) as Error & { suggestions?: string[] };
    const suggestions = extractSuggestions(payload);
    if (suggestions.length) enriched.suggestions = suggestions;
    throw enriched;
  }

  throw error;
}

export const clientAppointmentsService = {
  async getAvailability(payload: ClientAppointmentAvailabilityRequest): Promise<ClientAppointmentAvailabilityResponse> {
    const { data } = await api.post(API_ENDPOINTS.clientAppointments.availability, payload);
    return normalizeAvailabilityResponse(data);
  },
  async schedule(payload: ClientAppointmentScheduleRequest): Promise<Appointment> {
    try {
      const { data } = await api.post(API_ENDPOINTS.clientAppointments.schedule, payload);
      return unwrapItem<Appointment>(data);
    } catch (error) {
      enrichConflict(error);
    }
  },
  async cancel(appointmentId: string | number, payload: ClientAppointmentCancelRequest): Promise<Appointment> {
    try {
      const { data } = await api.patch(`${API_ENDPOINTS.clientAppointments.schedule.replace("/schedule", "")}/${appointmentId}/cancel`, payload);
      return unwrapItem<Appointment>(data);
    } catch (error) {
      enrichConflict(error);
    }
  }
};
