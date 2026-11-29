import type { LucideIcon } from "lucide-react";

export type ShellNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** true = hanya aktif bila path persis sama (untuk /admin dan /dashboard) */
  exact?: boolean;
  /** Angka kecil di kanan menu, mis. jumlah notifikasi */
  badge?: string;
};

export function isActive(pathname: string, item: Pick<ShellNavItem, "href" | "exact">) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}