import type { ApiRecord } from "@/lib/api-utils";
import type { UserRole } from "@/types/auth";

export type FieldType = "text" | "email" | "password" | "number" | "date" | "time" | "textarea" | "select" | "boolean";

export interface SelectOptionConfig {
  label: string;
  value: string;
}

export interface ResourceFieldConfig {
  name: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  createOnly?: boolean;
  readOnly?: boolean;
  options?: SelectOptionConfig[];
  placeholder?: string;
}

export interface ResourceConfig {
  key: string;
  title: string;
  description: string;
  endpoint: string;
  queryKey: string[];
  allowedRoles: UserRole[];
  fields: ResourceFieldConfig[];
  searchKeys?: string[];
  hiddenColumns?: string[];
  statusKeys?: string[];
  readOnly?: boolean;
  getPayload?: (values: ApiRecord, mode: "create" | "edit", original?: ApiRecord) => ApiRecord;
}
