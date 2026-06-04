import { ArrowDown, ArrowUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { MetricItem } from "@/types/common";

const toneClasses = {
  blue: "bg-blue-50 text-blue-600",
  teal: "bg-teal-50 text-teal-600",
  purple: "bg-purple-50 text-purple-600",
  orange: "bg-orange-50 text-orange-600",
  red: "bg-red-50 text-red-600"
};

export function MetricCard({ label, value, icon: Icon, trend, sparkline = [], tone = "blue" }: MetricItem) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {Icon ? (
            <div className={cn("flex h-12 w-12 items-center justify-center rounded-full", toneClasses[tone])}>
              <Icon className="h-6 w-6" />
            </div>
          ) : null}
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        {trend ? (
          <div className="flex items-center gap-2 text-sm">
            <span className={cn("inline-flex items-center gap-1 font-bold", trend.direction === "down" ? "text-red-600" : "text-teal-600")}>
              {trend.direction === "down" ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
              {trend.value}
            </span>
            <span className="text-muted-foreground">{trend.label}</span>
          </div>
        ) : null}
        <svg viewBox="0 0 110 32" className="h-8 w-24 overflow-visible">
          <polyline
            points={sparkline.map((point, index) => `${index * 12},${30 - point}`).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={cn(tone === "teal" ? "text-teal-500" : tone === "purple" ? "text-purple-500" : tone === "orange" ? "text-orange-500" : tone === "red" ? "text-red-500" : "text-blue-500")}
          />
        </svg>
      </div>
    </Card>
  );
}
