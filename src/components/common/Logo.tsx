import { cn } from "@/lib/utils";

export function Logo({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative h-9 w-9 shrink-0">
        <div className="absolute left-3 top-0 h-9 w-3 rounded-full bg-gradient-to-b from-blue-500 to-teal-500" />
        <div className="absolute left-0 top-3 h-3 w-9 rounded-full bg-gradient-to-r from-blue-500 to-teal-500" />
      </div>
      {!collapsed ? <span className="text-lg font-extrabold tracking-tight text-slate-950">Core Medical Operational</span> : null}
    </div>
  );
}
