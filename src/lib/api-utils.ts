export type ApiRecord = Record<string, unknown>;

export function unwrapList<T = ApiRecord>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const candidates = [obj.data, obj.items, obj.result, obj.results, obj.value, obj.records];
    for (const candidate of candidates) {
      if (Array.isArray(candidate)) return candidate as T[];
    }
  }
  return [];
}

export function unwrapItem<T = ApiRecord>(payload: unknown): T {
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "item", "result", "value"]) {
      if (obj[key] && typeof obj[key] === "object" && !Array.isArray(obj[key])) return obj[key] as T;
    }
  }
  return payload as T;
}

export function getRecordId(record: ApiRecord): string | number {
  const keys = ["id", "Id", "userId", "UserId", "patientId", "PatientId", "doctorId", "DoctorId", "roomId", "RoomId", "procedureId", "ProcedureId", "appointmentId", "AppointmentId", "supplyId", "SupplyId"];
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") return value;
  }
  return "";
}

export function humanizeKey(key: string) {
  return key
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (char) => char.toUpperCase());
}

export function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.map(formatValue).join(", ") : "—";
  if (typeof value === "object") return JSON.stringify(value);
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) return text.substring(0, 10);
  return text;
}

export function buildSelectOptions(records: ApiRecord[], labelKeys: string[], fallbackLabel = "Unnamed") {
  return records
    .map((record) => {
      const id = getRecordId(record);
      const label = labelKeys
        .map((key) => record[key])
        .filter(Boolean)
        .join(" - ") || fallbackLabel;
      return { label, value: String(id) };
    })
    .filter((option) => option.value);
}

export function normalizeStatus(status: unknown) {
  return String(status ?? "").trim().toLowerCase();
}
