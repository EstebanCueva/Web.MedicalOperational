"use client";

import { AppSidebar } from "./AppSidebar";
import { AppTopbar } from "./AppTopbar";
import { useUiStore } from "@/store/ui.store";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <div className={cn("min-h-screen transition-all duration-300", collapsed ? "lg:pl-[88px]" : "lg:pl-[280px]")}>
        <AppTopbar />
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
