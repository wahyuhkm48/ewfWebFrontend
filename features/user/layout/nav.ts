import {
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  LayoutDashboard,
  Settings,
  UserRound,
} from "lucide-react";
import type { ShellNavItem } from "@/features/shared/shell/nav";

export const userNav: ShellNavItem[] = [
  { label: "Beranda", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Lowongan", href: "/dashboard/lowongan", icon: BriefcaseBusiness },
  { label: "Lamaran Saya", href: "/dashboard/lamaran-saya", icon: FileText },
  { label: "Profil & Dokumen", href: "/dashboard/profil", icon: UserRound },
  { label: "Jadwal", href: "/dashboard/jadwal", icon: CalendarDays },
  { label: "Notifikasi", href: "/dashboard/notifikasi", icon: Bell, badge: "2" },
  { label: "Pengaturan Akun", href: "/dashboard/pengaturan-akun", icon: Settings },
];