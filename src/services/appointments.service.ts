import { AppointmentStatusValue, getAppointmentStatusValue } from "@/constants/appointment-status";
import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { getRecordId, unwrapItem, unwrapList, type ApiRecord } from "@/lib/api-utils";
import type { Appointment, CreateAppointmentRequest } from "@/types/appointment";
import type { CompatibilityResult } from "@/types/operationalCompatibility";
import { api } from "./api";
import { authService } from "./auth.service";

function pickValue(record: ApiRecord | undefined, keys: string[]) {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

function pickNumber(record: ApiRecord | undefined, keys: string[]) {
  const value = pickValue(record, keys);
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : undefined;
}

function pickString(record: ApiRecord | undefined, keys: string[]) {
  const value = pickValue(record, keys);
  return value === undefined ? undefined : String(value);
}

function normalizeText(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

function pickEntityDisplayName(record: ApiRecord | undefined, labelKeys: string[]) {
  const directLabel = pickString(record, labelKeys);
  if (directLabel) return directLabel;
  const code = pickString(record, ["code", "Code", "patientCode", "PatientCode", "procedureCode", "ProcedureCode"]);
  const name = pickString(record, ["name", "Name", "fullName", "FullName", "description", "Description"]);
  if (code && name) return `${code} - ${name}`;
  return name ?? code;
}

async function getEndpointItem(endpoint: string, id: unknown) {
  if (id === undefined || id === null || id === "") return undefined;
  try {
    const { data } = await api.get(`${endpoint}/${id}`);
    return unwrapItem<ApiRecord>(data);
  } catch {
    return undefined;
  }
}

async function enrichAppointmentReferences(appointments: Appointment[]): Promise<Appointment[]> {
  const patientIds = Array.from(new Set(appointments
    .map((appointment) => pickValue(appointment as ApiRecord, ["patientId", "PatientId"]))
    .filter((id) => id !== undefined && id !== null && id !== "")
    .map(String)));

  const procedureIds = Array.from(new Set(appointments
    .map((appointment) => pickValue(appointment as ApiRecord, ["procedureId", "ProcedureId"]))
    .filter((id) => id !== undefined && id !== null && id !== "")
    .map(String)));

  const [patients, procedures] = await Promise.all([
    Promise.all(patientIds.map(async (id) => [id, await getEndpointItem(API_ENDPOINTS.patients, id)] as const)),
    Promise.all(procedureIds.map(async (id) => [id, await getEndpointItem(API_ENDPOINTS.medicalProcedures, id)] as const))
  ]);

  const patientNameById = new Map<string, string>();
  for (const [id, patient] of patients) {
    const label = pickEntityDisplayName(patient, ["fullName", "FullName", "patientName", "PatientName", "name", "Name"]);
    if (label) patientNameById.set(id, label);
  }

  const procedureNameById = new Map<string, string>();
  for (const [id, procedure] of procedures) {
    const label = pickEntityDisplayName(procedure, ["procedureName", "ProcedureName", "name", "Name", "description", "Description"]);
    if (label) procedureNameById.set(id, label);
  }

  return appointments.map((appointment) => {
    const record = appointment as ApiRecord;
    const patientId = pickValue(record, ["patientId", "PatientId"]);
    const procedureId = pickValue(record, ["procedureId", "ProcedureId"]);
    const patientName = patientId !== undefined ? patientNameById.get(String(patientId)) : undefined;
    const procedureName = procedureId !== undefined ? procedureNameById.get(String(procedureId)) : undefined;

    return {
      ...appointment,
      ...(patientName ? { patientName, PatientName: patientName } : {}),
      ...(procedureName ? { procedureName, ProcedureName: procedureName } : {})
    };
  });
}

async function resolveEntityId(endpoint: string, result: ApiRecord, idKeys: string[], codeKeys: string[], nameKeys: string[]) {
  const directId = pickNumber(result, idKeys);
  if (directId) return directId;

  const code = normalizeText(pickString(result, codeKeys));
  const name = normalizeText(pickString(result, nameKeys));
  if (!code && !name) return undefined;

  const { data } = await api.get(endpoint);
  const records = unwrapList<ApiRecord>(data);
  const match = records.find((record) => {
    const recordCode = normalizeText(pickValue(record, codeKeys));
    const recordName = normalizeText(pickValue(record, nameKeys));
    return Boolean((code && recordCode === code) || (name && recordName === name));
  });

  return match ? Number(getRecordId(match)) : undefined;
}

function getCompatibilityAppointmentId(result: ApiRecord) {
  return pickValue(result, ["appointmentId", "AppointmentId", "medicalAppointmentId", "MedicalAppointmentId", "appointmentID", "AppointmentID", "id", "Id"]);
}

function buildMergedAppointmentPayload(appointment: Appointment, compatibilityResult: CompatibilityResult, doctorId?: number, roomId?: number): Partial<CreateAppointmentRequest> {
  const result = compatibilityResult as ApiRecord;
  const appointmentRecord = appointment as ApiRecord;

  const payload: Partial<CreateAppointmentRequest> = {
    appointmentCode: String(pickValue(appointmentRecord, ["appointmentCode", "AppointmentCode"]) ?? pickValue(result, ["appointmentCode", "AppointmentCode"]) ?? ""),
    patientId: Number(pickValue(appointmentRecord, ["patientId", "PatientId"]) ?? pickValue(result, ["patientId", "PatientId"])),
    procedureId: Number(pickValue(appointmentRecord, ["procedureId", "ProcedureId"]) ?? pickValue(result, ["procedureId", "ProcedureId"])),
    startDate: String(pickValue(appointmentRecord, ["startDate", "StartDate"]) ?? pickValue(result, ["startDate", "StartDate", "appointmentDate", "AppointmentDate"]) ?? ""),
    endDate: String(pickValue(appointmentRecord, ["endDate", "EndDate"]) ?? pickValue(result, ["endDate", "EndDate"]) ?? ""),
    status: AppointmentStatusValue.Scheduled
  };

  if (doctorId) {
    payload.doctorId = doctorId;
    payload["assignedDoctorId"] = doctorId;
  }
  if (roomId) {
    payload.roomId = roomId;
    payload["medicalRoomId"] = roomId;
    payload["assignedRoomId"] = roomId;
  }

  const doctorCode = pickString(result, ["doctorCode", "DoctorCode", "recommendedDoctorCode", "RecommendedDoctorCode"]);
  const doctorName = pickString(result, ["doctorName", "DoctorName", "recommendedDoctorName", "RecommendedDoctorName"]);
  const roomCode = pickString(result, ["roomCode", "RoomCode", "medicalRoomCode", "MedicalRoomCode", "recommendedRoomCode", "RecommendedRoomCode"]);
  const roomName = pickString(result, ["roomName", "RoomName", "recommendedRoomName", "RecommendedRoomName"]);
  if (doctorCode) payload["doctorCode"] = doctorCode;
  if (doctorName) payload["doctorName"] = doctorName;
  if (roomCode) payload["roomCode"] = roomCode;
  if (roomName) payload["roomName"] = roomName;

  Object.keys(payload).forEach((key) => {
    const typedKey = key as keyof typeof payload;
    const value = payload[typedKey];
    if (value === "" || Number.isNaN(value)) delete payload[typedKey];
  });

  return payload;
}

export const appointmentsService = {
  async getAll(): Promise<Appointment[]> {
    const { data } = await api.get(API_ENDPOINTS.medicalAppointments);
    const appointments = unwrapList<Appointment>(data);
    return enrichAppointmentReferences(appointments);
  },
  async getById(id: string | number): Promise<Appointment> {
    const { data } = await api.get(`${API_ENDPOINTS.medicalAppointments}/${id}`);
    const appointment = unwrapItem<Appointment>(data);
    const [enrichedAppointment] = await enrichAppointmentReferences([appointment]);
    return enrichedAppointment ?? appointment;
  },
  async getAppointmentsForDoctor(doctorId?: string | number | null): Promise<Appointment[]> {
    if (!doctorId) return [];
    const { data } = await api.get(`${API_ENDPOINTS.medicalAppointments}/doctor/${doctorId}`);
    const appointments = unwrapList<Appointment>(data);
    return enrichAppointmentReferences(appointments);
  },
  async getMyAppointments(): Promise<Appointment[]> {
    const profile = await authService.me();
    return this.getAppointmentsForDoctor(profile.doctorId);
  },
  async create(request: CreateAppointmentRequest): Promise<Appointment> {
    const { data } = await api.post(API_ENDPOINTS.medicalAppointments, {
      ...request,
      status: getAppointmentStatusValue(request.status)
    });
    return unwrapItem<Appointment>(data);
  },
  async update(id: string | number, request: Partial<CreateAppointmentRequest>): Promise<Appointment> {
    const { data } = await api.put(`${API_ENDPOINTS.medicalAppointments}/${id}`, {
      ...request,
      status: request.status === undefined ? undefined : getAppointmentStatusValue(request.status)
    });
    return unwrapItem<Appointment>(data);
  },
  async scheduleFromCompatibilityResult(result: CompatibilityResult): Promise<Appointment> {
    const compatibilityRecord = result as ApiRecord;
    const appointmentId = getCompatibilityAppointmentId(compatibilityRecord);
    if (!appointmentId) throw new Error("The backend result did not include an appointmentId.");

    const [appointment, doctorId, roomId] = await Promise.all([
      this.getById(String(appointmentId)),
      resolveEntityId(
        API_ENDPOINTS.doctors,
        compatibilityRecord,
        ["doctorId", "DoctorId", "recommendedDoctorId", "RecommendedDoctorId", "assignedDoctorId", "AssignedDoctorId"],
        ["doctorCode", "DoctorCode", "recommendedDoctorCode", "RecommendedDoctorCode"],
        ["doctorName", "DoctorName", "recommendedDoctorName", "RecommendedDoctorName", "fullName", "FullName"]
      ),
      resolveEntityId(
        API_ENDPOINTS.medicalRooms,
        compatibilityRecord,
        ["roomId", "RoomId", "medicalRoomId", "MedicalRoomId", "recommendedRoomId", "RecommendedRoomId", "assignedRoomId", "AssignedRoomId"],
        ["roomCode", "RoomCode", "medicalRoomCode", "MedicalRoomCode", "recommendedRoomCode", "RecommendedRoomCode"],
        ["roomName", "RoomName", "name", "Name", "recommendedRoomName", "RecommendedRoomName"]
      )
    ]);

    const payload = buildMergedAppointmentPayload(appointment, result, doctorId, roomId);
    const { data } = await api.put(`${API_ENDPOINTS.medicalAppointments}/${appointmentId}`, payload);
    return unwrapItem<Appointment>(data);
  },
  async remove(id: string | number): Promise<void> {
    await api.delete(`${API_ENDPOINTS.medicalAppointments}/${id}`);
  }
};
