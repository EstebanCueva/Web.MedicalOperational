"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { navigationItems, utilityItems } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";

export function AppSidebar() {
  const pathname = usePathname();
  const role = useAuthStore((state) => state.user?.role);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const nav = navigationItems.filter((item) => role && item.roles.includes(role));

  return (
    <aside className={cn("fixed inset-y-0 left-0 z-40 hidden border-r border-border bg-card transition-all duration-300 lg:flex lg:flex-col", collapsed ? "w-[88px]" : "w-[280px]")}>
      <div className="flex h-[72px] items-center justify-between border-b border-border px-6">
        <Logo collapsed={collapsed} />
        {!collapsed ? (
          <Button variant="ghost" size="icon" onClick={toggleSidebar}>
            <Menu className="h-5 w-5" />
          </Button>
        ) : null}
      </div>
      {collapsed ? (
        <div className="flex justify-center pt-4">
          <Button variant="ghost" size="icon" onClick={toggleSidebar}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      ) : null}
      <nav className="flex-1 space-y-1 px-3 py-6">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              href={item.href}
              key={item.href}
              className={cn(
                "flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-blue-50 hover:text-primary",
                active && "bg-blue-50 text-primary",
                collapsed && "justify-center px-0"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed ? <span>{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border px-3 py-5">
        {utilityItems.map((item) => (
          <Link key={item.href} href={item.href} className={cn("flex h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-slate-600 hover:bg-muted", collapsed && "justify-center px-0")}>
            <item.icon className="h-5 w-5" />
            {!collapsed ? <span>{item.label}</span> : null}
          </Link>
        ))}
      </div>
    </aside>
  );
}
