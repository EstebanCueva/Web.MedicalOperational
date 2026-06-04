"use client";

import { usePathname } from "next/navigation";

export function AppBreadcrumb() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  return (
    <div className="mb-4 text-sm text-muted-foreground">
      Home {parts.map((part) => ` / ${part.replaceAll("-", " ")}`)}
    </div>
  );
}
