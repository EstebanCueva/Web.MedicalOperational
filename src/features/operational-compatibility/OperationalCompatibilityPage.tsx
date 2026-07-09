"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { CalendarDays, CheckCircle2, DoorOpen, Download, PlayCircle, Stethoscope, XCircle } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { DataTable } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { FilterCard } from "@/components/common/FilterCard";
import { MetricCard } from "@/components/common/MetricCard";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useOperationalCompatibilityAnalysis } from "@/hooks/useOperationalCompatibility";
import { formatValue } from "@/lib/api-utils";
import { appointmentsService } from "@/services/appointments.service";
import { proceduresService } from "@/services/procedures.service";
import type { CompatibilityResult, OperationalCompatibilityRequest } from "@/types/operationalCompatibility";
import { toast } from "sonner";
import { ScheduleRecommendationDialog } from "./components/ScheduleRecommendationDialog";

function asList(value: unknown) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean).join(", ") || "—";
  return formatValue(value);
}

function isCompatibleOption(result: CompatibilityResult) {
  const status = String(result.status ?? "").toLowerCase();
  return result.isCompatible === true || status === "compatible";
}

export function OperationalCompatibilityPage() {
  const [filters, setFilters] = useState<OperationalCompatibilityRequest>({
    analysisDate: "2026-05-20",
    specialtyCode: "",
    procedureCode: "",
    includeOnlyCompatible: true,
    saveResults: true
  });

  const queryClient = useQueryClient();
  const mutation = useOperationalCompatibilityAnalysis();
  const scheduleMutation = useMutation({
    mutationFn: (result: CompatibilityResult) => appointmentsService.scheduleFromCompatibilityResult(result),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-live"] });
      toast.success("Appointment scheduled with the selected doctor and room");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not schedule appointment");
    }
  });
  const data = mutation.data;
  const proceduresQuery = useQuery({ queryKey: ["medical-procedures", "compatibility-select"], queryFn: proceduresService.getAll });

  const procedureOptions = useMemo(() => [{ label: "All Procedures", value: "" }, ...(proceduresQuery.data ?? []).map((procedure) => {
    const code = String(procedure.procedureCode ?? procedure.ProcedureCode ?? "");
    const name = String(procedure.name ?? procedure.Name ?? procedure.procedureName ?? procedure.ProcedureName ?? "Procedure");
    return { label: code ? `${code} - ${name}` : name, value: code };
  }).filter((option) => option.value)], [proceduresQuery.data]);

  const columns = useMemo<ColumnDef<CompatibilityResult>[]>(() => [
    { accessorKey: "appointmentTime", header: "Appointment", cell: ({ row }) => <div><p className="font-bold">{formatValue(row.original.appointmentTime)}</p><p className="text-xs text-muted-foreground">{filters.analysisDate}</p></div> },
    { accessorKey: "patientName", header: "Patient", cell: ({ row }) => <span className="font-semibold">{formatValue(row.original.patientName)}</span> },
    { accessorKey: "procedureName", header: "Procedure", cell: ({ row }) => formatValue(row.original.procedureName) },
    { accessorKey: "doctorName", header: "Doctor", cell: ({ row }) => <div><p className="font-semibold">{formatValue(row.original.doctorName)}</p><p className="text-xs text-muted-foreground">Specialist</p></div> },
    { accessorKey: "roomName", header: "Room", cell: ({ row }) => formatValue(row.original.roomName) },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusBadge status={String(row.original.status ?? "Pending")} /> },
    { accessorKey: "missingEquipment", header: "Missing Equipment", cell: ({ row }) => asList(row.original.missingEquipment) },
    { accessorKey: "missingSupplies", header: "Missing Supplies", cell: ({ row }) => asList(row.original.missingSupplies) },
    { accessorKey: "conflicts", header: "Conflicts", cell: ({ row }) => asList(row.original.conflicts) },
    { accessorKey: "notes", header: "Next Available", cell: ({ row }) => asList(row.original.nextAvailableDate) },
    {
      id: "schedule",
      header: "Schedule",
      cell: ({ row }) => {
        const compatible = isCompatibleOption(row.original);
        const isScheduling = scheduleMutation.isPending && scheduleMutation.variables === row.original;
        return (
          <ScheduleRecommendationDialog
            item={row.original}
            disabled={!compatible || scheduleMutation.isPending}
            loading={isScheduling}
            onConfirm={async () => { await scheduleMutation.mutateAsync(row.original); }}
          />
        );
      }
    }
  ], [filters.analysisDate, scheduleMutation]);

  const metrics = data ? [
    { label: "Appointments Analyzed", value: data.metrics.totalAppointmentsAnalyzed, icon: CalendarDays, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "blue" as const },
    { label: "Active Doctors", value: data.metrics.totalDoctorsAnalyzed, icon: Stethoscope, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "teal" as const },
    { label: "Rooms Analyzed", value: data.metrics.totalRoomsAnalyzed, icon: DoorOpen, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "purple" as const },
    { label: "Compatible Options", value: data.metrics.totalCompatibleOptions, icon: CheckCircle2, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "teal" as const },
    { label: "Rejected Options", value: data.metrics.totalRejectedOptions, icon: XCircle, trend: { value: "Live", direction: "neutral" as const, label: "from backend" }, sparkline: [], tone: "red" as const }
  ] : [];

  const summary = data?.summary ?? {
    compatible: data?.results?.filter((item) => String(item.status).toLowerCase() === "compatible").length ?? 0,
    partiallyCompatible: data?.results?.filter((item) => String(item.status).toLowerCase().includes("partial")).length ?? 0,
    notCompatible: data?.results?.filter((item) => String(item.status).toLowerCase().includes("not")).length ?? 0,
    overallScore: data?.results?.length ? Math.round(((data.results.filter((item) => String(item.status).toLowerCase() === "compatible").length) / data.results.length) * 100) : 0
  };

  const chartData = [
    { name: "Compatible", value: summary.compatible, fill: "#0faaa6" },
    { name: "Partially Compatible", value: summary.partiallyCompatible, fill: "#8b5cf6" },
    { name: "Not Compatible", value: summary.notCompatible, fill: "#fb6b3b" }
  ];

  return (
    <div>
      <PageHeader title="Operational Compatibility" description="Analyze backend resource compatibility and identify optimal scheduling options" actions={<Button variant="outline"><CalendarDays className="h-4 w-4" /> {filters.analysisDate}</Button>} />
      <FilterCard>
        <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr_1.3fr_0.8fr_0.8fr_180px] lg:items-end">
          <div className="space-y-2"><Label>Analysis Date</Label><Input type="date" value={filters.analysisDate} onChange={(e) => setFilters((prev) => ({ ...prev, analysisDate: e.target.value }))} /></div>
          <div className="space-y-2"><Label>Specialty Code</Label><Input placeholder="RAD, CAR, PED..." value={filters.specialtyCode} onChange={(e) => setFilters((prev) => ({ ...prev, specialtyCode: e.target.value }))} /></div>
          <div className="space-y-2"><Label>Procedure</Label><Select value={filters.procedureCode} onChange={(e) => setFilters((prev) => ({ ...prev, procedureCode: e.target.value }))} options={procedureOptions} /></div>
          <div className="space-y-3"><Label>Include Only Compatible</Label><Switch checked={filters.includeOnlyCompatible} onCheckedChange={(value) => setFilters((prev) => ({ ...prev, includeOnlyCompatible: value }))} /></div>
          <div className="space-y-3"><Label>Save Results</Label><Switch checked={filters.saveResults} onCheckedChange={(value) => setFilters((prev) => ({ ...prev, saveResults: value }))} /></div>
          <Button className="h-12" onClick={() => mutation.mutate(filters)} disabled={mutation.isPending}><PlayCircle className="h-5 w-5" /> {mutation.isPending ? "Running..." : "Run Analysis"}</Button>
        </div>
      </FilterCard>

      {!data ? (
        <EmptyState title="Run an analysis" description="No mock data is shown here. Press Run Analysis to load real compatibility results from your backend endpoint." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
          <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_390px]">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold">Compatibility Results</h2>
                <div className="flex gap-2"><Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export Results</Button><Button variant="outline" size="sm">Sort by: Backend Order</Button></div>
              </div>
              <DataTable columns={columns} data={data.results ?? []} pageSize={6} />
            </div>
            <Card>
              <CardHeader><CardTitle>Insights</CardTitle></CardHeader>
              <CardContent>
                <h3 className="font-bold">General Observations</h3>
                <div className="mt-4 space-y-3">
                  {(data.observations ?? []).length ? (data.observations ?? []).map((item) => <p key={item} className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {item}</p>) : <p className="text-sm text-muted-foreground">The backend did not return observations.</p>}
                </div>
                <h3 className="mt-7 font-bold">Compatibility Outcomes</h3>
                <div className="mt-4 grid grid-cols-[150px_1fr] items-center gap-4">
                  <div className="relative h-[150px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={chartData} innerRadius={48} outerRadius={72} dataKey="value" stroke="none">
                          {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center"><p className="text-2xl font-extrabold">{summary.overallScore}%</p><p className="text-[10px] text-muted-foreground">Overall</p></div>
                  </div>
                  <div className="space-y-3 text-sm">
                    {chartData.map((item) => <div key={item.name} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: item.fill }} />{item.name}</span><b>{item.value}</b></div>)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
