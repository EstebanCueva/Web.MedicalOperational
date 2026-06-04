import type { ElementType } from "react";

export type Status = "Active" | "Inactive" | "Scheduled" | "Pending" | "Cancelled" | "Completed" | "In Progress";

export interface MetricTrend {
  value: string;
  direction: "up" | "down" | "neutral";
  label: string;
}

export interface MetricItem {
  label: string;
  value: string | number;
  icon?: ElementType;
  trend?: MetricTrend;
  sparkline?: number[];
  tone?: "blue" | "teal" | "purple" | "orange" | "red";
}
