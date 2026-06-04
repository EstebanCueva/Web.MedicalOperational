"use client";

import { Bell, CalendarDays, DoorOpen, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const notifications = [
  { icon: CalendarDays, title: "Appointment scheduled", time: "10:24 AM" },
  { icon: UserRound, title: "New patient registered", time: "9:58 AM" },
  { icon: DoorOpen, title: "Room 3 is available", time: "9:32 AM" }
];

export function NotificationDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">3</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="px-3 py-2">
          <p className="font-bold">Notifications</p>
          <p className="text-xs text-muted-foreground">Latest operational activity</p>
        </div>
        {notifications.map((item) => (
          <DropdownMenuItem key={item.title}>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <item.icon className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.time}</p>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
