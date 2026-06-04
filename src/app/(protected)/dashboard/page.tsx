"use client";

import { AdminDashboard } from "@/features/dashboard/AdminDashboard";
import { DoctorDashboard } from "@/features/dashboard/DoctorDashboard";
import { useAuthStore } from "@/store/auth.store";

export default function DashboardPage() {
  const role = useAuthStore((state) => state.user?.role);
  if (role === "Doctor") return <DoctorDashboard />;
  return <AdminDashboard />;
}
