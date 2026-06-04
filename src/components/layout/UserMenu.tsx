"use client";

import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { initials } from "@/lib/utils";
import { roleLabels } from "@/lib/roles";
import { useAuthStore } from "@/store/auth.store";

export function UserMenu() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  if (!user) return null;
  const onLogout = () => {
    logout();
    router.replace("/login");
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-teal-100 font-bold text-primary">
            {initials(user.fullName)}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-bold">{user.fullName}</p>
            <p className="text-xs text-muted-foreground">{roleLabels[user.role]}</p>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem><UserRound className="h-4 w-4" /> Profile</DropdownMenuItem>
        <DropdownMenuSeparator className="my-2 h-px bg-border" />
        <DropdownMenuItem onClick={onLogout} className="text-red-600"><LogOut className="h-4 w-4" /> Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
