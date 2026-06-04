"use client";

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays } from "lucide-react";
import { ActivityFeed } from "@/components/common/ActivityFeed";
import { CompatibilityScore } from "@/components/common/CompatibilityScore";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { MetricCard } from "@/components/common/MetricCard";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboardData } from "@/hooks/useDashboardData";
import { type ApiRecord } from "@/lib/api-utils";

function value(record: ApiRecord, keys: string[], fallback = "—") {
  for (const key of keys) {
    const current = record[key];
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  return fallback;
}

export function AdminDashboard() {
  const dashboardQuery = useDashboardData();

  if (dashboardQuery.isLoading) return <LoadingState message="Loading dashboard from backend..." />;
  if (dashboardQuery.isError || !dashboardQuery.data) return <ErrorState title="Could not load dashboard" message="The dashboard only shows backend data. Verify /api/patients, /api/doctors, /api/medical-rooms and /api/medical-appointments." />;

  const { dashboardMetrics, appointmentsChartData, recentActivity, appointments, compatibilityScore } = dashboardQuery.data;

  return (
    <div>
      <PageHeader
        title="Admin Overview"
        description="Real-time summary loaded from your backend"
        actions={<Button variant="outline" onClick={() => dashboardQuery.refetch()}><CalendarDays className="h-4 w-4" /> Refresh live data</Button>}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Appointments Overview</CardTitle>
            <Button variant="outline" size="sm">Last 7 backend days</Button>
          </CardHeader>
          <CardContent className="h-[300px]">
            {appointmentsChartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={appointmentsChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Completed" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Scheduled" stroke="#0faaa6" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Cancelled" stroke="#9ca3af" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center rounded-2xl bg-slate-50 text-sm text-muted-foreground">No appointment history returned by the backend.</div>}
          </CardContent>
        </Card>
        <ActivityFeed items={recentActivity} />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Appointments</CardTitle>
            <button className="text-sm font-semibold text-primary">Backend data</button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr><th className="py-2">Time</th><th>Code</th><th>Patient</th><th>Procedure</th><th>Status</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {appointments.slice(0, 5).map((appointment, index) => (
                    <tr key={String(appointment.id ?? appointment.appointmentId ?? index)}><td className="py-3 font-semibold">{value(appointment, ["startDate", "StartDate", "time", "appointmentTime"], "").includes("T") ? value(appointment, ["startDate", "StartDate"], "").split("T")[1]?.substring(0, 5) : value(appointment, ["time", "appointmentTime", "Time", "AppointmentTime"]).substring(0, 5)}</td><td>{value(appointment, ["appointmentCode", "AppointmentCode"])}</td><td>{value(appointment, ["patientName", "PatientName", "patientId", "PatientId"])}</td><td>{value(appointment, ["procedureName", "ProcedureName", "name", "Name", "procedureId", "ProcedureId"])}</td><td><StatusBadge status={value(appointment, ["status", "Status"], "Pending")} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Operational Compatibility</CardTitle>
            <button className="text-sm font-semibold text-primary">Derived from backend</button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-[180px_1fr]">
              <CompatibilityScore score={compatibilityScore} />
              <div className="space-y-4">
                {[
                  ["Appointment Completion", compatibilityScore],
                  ["Appointments Loaded", appointments.length ? 100 : 0],
                  ["Pending Control", Math.max(0, compatibilityScore)]
                ].map(([label, score]) => (
                  <div key={String(label)} className="grid grid-cols-[150px_1fr_40px] items-center gap-3 text-sm">
                    <span>{label}</span>
                    <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-teal-500" style={{ width: `${score}%` }} /></div>
                    <span className="font-semibold">{score}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-muted-foreground">No mock metrics are used. This summary is calculated from the appointments returned by your API.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
