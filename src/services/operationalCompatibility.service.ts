import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { unwrapItem } from "@/lib/api-utils";
import type { OperationalCompatibilityRequest, OperationalCompatibilityResponse } from "@/types/operationalCompatibility";
import { api } from "./api";

function normalizeOperationalCompatibilityResponse(payload: unknown): OperationalCompatibilityResponse {
  const data = unwrapItem<Record<string, unknown>>(payload);
  const metricsSource = data.metrics && typeof data.metrics === "object" ? data.metrics as Record<string, unknown> : {};
  const results = Array.isArray(data.results) ? data.results : [];
  const compatible = results.filter((item) => String((item as Record<string, unknown>).status ?? "").toLowerCase() === "compatible").length;
  const partiallyCompatible = results.filter((item) => String((item as Record<string, unknown>).status ?? "").toLowerCase().includes("partial")).length;
  const notCompatible = results.filter((item) => String((item as Record<string, unknown>).status ?? "").toLowerCase().includes("not")).length;

  return {
    ...data,
    metrics: {
      totalAppointmentsAnalyzed: Number(data.totalAppointmentsAnalyzed ?? metricsSource.totalAppointmentsAnalyzed ?? 0),
      totalDoctorsAnalyzed: Number(data.totalDoctorsAnalyzed ?? metricsSource.totalDoctorsAnalyzed ?? 0),
      totalRoomsAnalyzed: Number(data.totalRoomsAnalyzed ?? metricsSource.totalRoomsAnalyzed ?? 0),
      totalCompatibleOptions: Number(data.totalCompatibleOptions ?? metricsSource.totalCompatibleOptions ?? compatible),
      totalRejectedOptions: Number(data.totalRejectedOptions ?? metricsSource.totalRejectedOptions ?? notCompatible)
    },
    results: results as OperationalCompatibilityResponse["results"],
    observations: (Array.isArray(data.generalObservations) ? data.generalObservations : Array.isArray(data.observations) ? data.observations : []) as string[],
    summary: {
      compatible,
      partiallyCompatible,
      notCompatible,
      overallScore: results.length ? Math.round((compatible / results.length) * 100) : 0
    }
  } as OperationalCompatibilityResponse;
}

export const operationalCompatibilityService = {
  async analyze(request: OperationalCompatibilityRequest): Promise<OperationalCompatibilityResponse> {
    const payload = {
      analysisDate: request.analysisDate.includes("T") ? request.analysisDate : `${request.analysisDate}T00:00:00`,
      specialtyCode: request.specialtyCode || null,
      procedureCode: request.procedureCode || null,
      includeOnlyCompatible: request.includeOnlyCompatible,
      saveResults: request.saveResults
    };
    const { data } = await api.post(API_ENDPOINTS.operationalCompatibility.analyze, payload);
    return normalizeOperationalCompatibilityResponse(data);
  },
  async analyzeDemo(): Promise<OperationalCompatibilityResponse> {
    const { data } = await api.post(API_ENDPOINTS.operationalCompatibility.analyzeDemo, {});
    return normalizeOperationalCompatibilityResponse(data);
  }
};
