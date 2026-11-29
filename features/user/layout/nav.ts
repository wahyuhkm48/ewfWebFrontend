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
  { label: "Beranda", href: "/user/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Lowongan", href: "/user/dashboard/lowongan", icon: BriefcaseBusiness },
  { label: "Lamaran Saya", href: "/user/dashboard/lamaran-saya", icon: FileText },
  { label: "Profil & Dokumen", href: "/user/dashboard/profil", icon: UserRound },
  { label: "Jadwal", href: "/user/dashboard/jadwal", icon: CalendarDays },
  { label: "Notifikasi", href: "/user/dashboard/notifikasi", icon: Bell },
  { label: "Pengaturan Akun", href: "/user/dashboard/pengaturan-akun", icon: Settings },
];