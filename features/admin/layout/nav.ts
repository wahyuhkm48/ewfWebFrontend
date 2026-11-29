import {
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  LayoutDashboard,
  ScrollText,
  UsersRound,
} from "lucide-react";
import type { ShellNavItem } from "@/features/shared/shell/nav";

export const adminNav: ShellNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Lowongan", href: "/admin/lowongan", icon: BriefcaseBusiness },
  { label: "Pelamar", href: "/admin/pelamar", icon: UsersRound },
  { label: "Jadwal Interview", href: "/admin/jadwal-interview", icon: CalendarClock },
  { label: "Laporan", href: "/admin/laporan", icon: BarChart3 },
  { label: "Audit Log", href: "/admin/audit-log", icon: ScrollText },
];