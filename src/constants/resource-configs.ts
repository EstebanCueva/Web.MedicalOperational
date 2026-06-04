import { API_ENDPOINTS } from "@/constants/api-endpoints";
import type { ResourceConfig } from "@/types/resource";

export const patientsConfig: ResourceConfig = {
  key: "patients",
  title: "Patients",
  description: "Manage real patient records from GET/POST/PUT/DELETE /api/patients.",
  endpoint: API_ENDPOINTS.patients,
  queryKey: ["patients"],
  allowedRoles: ["Admin", "Receptionist", "OperationalManager"],
  searchKeys: ["patientCode", "PatientCode", "fullName", "FullName", "documentNumber", "DocumentNumber"],
  statusKeys: ["isActive", "IsActive"],
  fields: [
    { name: "patientCode", label: "Patient Code", required: true, placeholder: "PAT-021" },
    { name: "fullName", label: "Full Name", required: true, placeholder: "Patient full name" },
    { name: "documentNumber", label: "Document Number", required: true, placeholder: "0102030421" },
    { name: "birthDate", label: "Birth Date", type: "date", required: true },
    { name: "isActive", label: "Active", type: "boolean" }
  ]
};

export const doctorsConfig: ResourceConfig = {
  key: "doctors",
  title: "Doctors",
  description: "Manage real doctors from GET/POST/PUT/DELETE /api/doctors.",
  endpoint: API_ENDPOINTS.doctors,
  queryKey: ["doctors"],
  allowedRoles: ["Admin", "Receptionist", "OperationalManager"],
  searchKeys: ["doctorCode", "DoctorCode", "fullName", "FullName", "licenseNumber", "LicenseNumber"],
  statusKeys: ["isActive", "IsActive"],
  fields: [
    { name: "doctorCode", label: "Doctor Code", required: true, placeholder: "DOC-013" },
    { name: "fullName", label: "Full Name", required: true, placeholder: "Dr. Nombre Apellido" },
    { name: "licenseNumber", label: "License Number", required: true, placeholder: "LIC-MED-1013" },
    { name: "isActive", label: "Active", type: "boolean" }
  ]
};

export const roomsConfig: ResourceConfig = {
  key: "medical-rooms",
  title: "Medical Rooms",
  description: "Manage real medical rooms from GET/POST/PUT/DELETE /api/medical-rooms.",
  endpoint: API_ENDPOINTS.medicalRooms,
  queryKey: ["medical-rooms"],
  allowedRoles: ["Admin", "Receptionist", "OperationalManager"],
  searchKeys: ["roomCode", "RoomCode", "name", "Name", "status", "Status"],
  statusKeys: ["status", "Status"],
  fields: [
    { name: "roomCode", label: "Room Code", required: true, placeholder: "ROOM-GEN-02" },
    { name: "name", label: "Name", required: true, placeholder: "Consultorio Medicina General 2" },
    { name: "status", label: "Status", type: "select", required: true, options: [
      { label: "Available", value: "Available" },
      { label: "In Maintenance", value: "InMaintenance" },
      { label: "Closed", value: "Closed" }
    ] }
  ]
};

export const proceduresConfig: ResourceConfig = {
  key: "medical-procedures",
  title: "Medical Procedures",
  description: "Manage real procedures from GET/POST/PUT/DELETE /api/medical-procedures.",
  endpoint: API_ENDPOINTS.medicalProcedures,
  queryKey: ["medical-procedures"],
  allowedRoles: ["Admin", "Receptionist", "OperationalManager"],
  searchKeys: ["procedureCode", "ProcedureCode", "name", "Name", "requiredSpecialtyId", "RequiredSpecialtyId"],
  statusKeys: ["isActive", "IsActive"],
  fields: [
    { name: "procedureCode", label: "Procedure Code", required: true, placeholder: "PROC-GEN-CONTROL" },
    { name: "name", label: "Name", required: true, placeholder: "Consulta médica general" },
    { name: "requiredSpecialtyId", label: "Required Specialty Id", type: "number", required: true, placeholder: "5" },
    { name: "estimatedDurationMinutes", label: "Estimated Duration Minutes", type: "number", required: true, placeholder: "30" },
    { name: "isActive", label: "Active", type: "boolean" }
  ]
};

export const resourceConfigs = {
  patients: patientsConfig,
  doctors: doctorsConfig,
  rooms: roomsConfig,
  procedures: proceduresConfig
};
