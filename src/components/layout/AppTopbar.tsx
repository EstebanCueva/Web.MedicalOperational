"use client";

import { Bell, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUiStore } from "@/store/ui.store";
import { NotificationDropdown } from "./NotificationDropdown";
import { UserMenu } from "./UserMenu";

export function AppTopbar() {
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
          <Menu className="h-5 w-5" />
        </Button>
      </div>
      <div className="hidden w-full max-w-[520px] items-center md:flex">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search patients, appointments, rooms..." />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <NotificationDropdown />
        <UserMenu />
      </div>
    </header>
  );
}
