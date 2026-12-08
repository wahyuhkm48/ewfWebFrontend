"use client";

import type { ReactNode } from "react";
import AppShell from "@/features/shared/shell/AppShell";
import { USER_BASE } from "@/lib/routes";
import { userNav } from "./nav";

export default function UserShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AppShell
      nav={userNav}
      homeHref={USER_BASE}
      brandSub="MEMBER AREA"
      title="Member Area"
      storagePrefix="ewf_user"
      help={{ href: "/user/dashboard/bantuan" }}
      account={{ href: "/user/dashboard/pengaturan-akun" }}
    >
      <div className="mx-auto max-w-[1440px]">{children}</div>
    </AppShell>
  );
}