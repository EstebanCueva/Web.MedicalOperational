import type { ApiRecord } from "@/lib/api-utils";

export interface OperationalCompatibilityRequest extends ApiRecord {
  analysisDate: string;
  specialtyCode?: string;
  procedureCode?: string;
  includeOnlyCompatible: boolean;
  saveResults: boolean;
}

export interface OperationalCompatibilityMetrics extends ApiRecord {
  totalAppointmentsAnalyzed: number;
  totalDoctorsAnalyzed: number;
  totalRoomsAnalyzed: number;
  totalCompatibleOptions: number;
  totalRejectedOptions: number;
}

export interface CompatibilityResult extends ApiRecord {
  id?: string | number;
  appointmentId?: string | number;
  medicalAppointmentId?: string | number;
  appointmentCode?: string;
  appointmentTime?: string;
  startDate?: string;
  endDate?: string;
  patientId?: string | number;
  patientName?: string;
  procedureId?: string | number;
  procedureCode?: string;
  procedureName?: string;
  doctorId?: string | number;
  doctorCode?: string;
  doctorName?: string;
  roomId?: string | number;
  medicalRoomId?: string | number;
  roomCode?: string;
  roomName?: string;
  isCompatible?: boolean;
  status?: "Compatible" | "NotCompatible" | "Not Compatible" | "Partially Compatible" | string;
  missingEquipment?: string[] | string;
  missingSupplies?: string[] | string;
  conflicts?: string[] | string;
  explanation?: string;
  nextAvailableDate?: string;
}

export interface OperationalCompatibilityResponse extends ApiRecord {
  analysisDate?: string;
  totalAppointmentsAnalyzed?: number;
  totalDoctorsAnalyzed?: number;
  totalRoomsAnalyzed?: number;
  totalCompatibleOptions?: number;
  totalRejectedOptions?: number;
  metrics: OperationalCompatibilityMetrics;
  results: CompatibilityResult[];
  generalObservations?: string[];
  observations?: string[];
  summary?: {
    compatible: number;
    partiallyCompatible: number;
    notCompatible: number;
    overallScore: number;
  };
}
