export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    me: "/api/auth/me"
  },
  patients: "/api/patients",
  doctors: "/api/doctors",
  medicalAppointments: "/api/medical-appointments",
  medicalProcedures: "/api/medical-procedures",
  medicalRooms: "/api/medical-rooms",
  operationalCompatibility: {
    analyze: "/api/operational-compatibility/analyze",
    analyzeDemo: "/api/operational-compatibility/analyze-demo"
  }
} as const;
