import {
  CalendarDays,
  ClipboardCheck,
  DoorOpen,
  HelpCircle,
  Home,
  ListChecks,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound
} from "lucide-react";
import type { ElementType } from "react";
import type { UserRole } from "@/types/auth";

export interface NavItem {
  label: string;
  href: string;
  icon: ElementType;
  roles: UserRole[];
}

export const navigationItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: Home, roles: ["Admin", "OperationalManager", "Receptionist", "Doctor"] },
  { label: "Operational Compatibility", href: "/operational-compatibility", icon: ShieldCheck, roles: ["Admin", "OperationalManager"] },
  { label: "My Appointments", href: "/my-appointments", icon: ListChecks, roles: ["Receptionist", "Doctor"] },
  { label: "Appointments", href: "/appointments", icon: CalendarDays, roles: ["Admin", "OperationalManager", "Receptionist", "Doctor"] },
  { label: "Patients", href: "/patients", icon: UserRound, roles: ["Admin", "Receptionist", "OperationalManager"] },
  { label: "Doctors", href: "/doctors", icon: Stethoscope, roles: ["Admin", "Receptionist", "OperationalManager"] },
  { label: "Rooms", href: "/rooms", icon: DoorOpen, roles: ["Admin", "OperationalManager", "Receptionist"] },
  { label: "Procedures", href: "/procedures", icon: ClipboardCheck, roles: ["Admin", "OperationalManager", "Receptionist"] }
];

export const utilityItems = [
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Help & Support", href: "/help", icon: HelpCircle }
];
