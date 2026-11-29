"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { isActive } from "@/features/shared/shell/nav";
import { useUserName } from "../dashboard/useUserName";
import { userNav } from "./nav";

export default function UserHeader() {
  const pathname = usePathname();
  const userName = useUserName();

  const current = userNav.find((item) => isActive(pathname, item));
  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 hidden border-b border-slate-200/80 bg-white/95 backdrop-blur lg:block">
      <div className="flex h-[4.25rem] items-center justify-between px-[clamp(16px,3vw,40px)]">
        <p className="text-sm font-medium text-slate-500">
          Member Area <span className="mx-2 text-slate-300">/</span>
          <span className="text-ink">{current?.label ?? "Bantuan"}</span>
        </p>

        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/notifikasi"
            aria-label="Notifikasi"
            className="relative grid h-10 w-10 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-ink"
          >
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />
          </Link>

          <span className="h-8 w-px bg-slate-200" />

          <Link href="/dashboard/profil" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ffe4d1] font-display text-sm font-extrabold text-brand">
              {initials}
            </span>
            <span>
              <span className="block text-xs font-bold text-ink">{userName}</span>
              <span className="block text-[10px] text-slate-500">Member</span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}