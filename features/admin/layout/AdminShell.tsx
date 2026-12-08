"use client";

import type { ReactNode } from "react";
import AppShell from "@/features/shared/shell/AppShell";
import { ADMIN_BASE } from "@/lib/routes";
import { adminNav } from "./nav";

export default function AdminShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AppShell
      nav={adminNav}
      homeHref={ADMIN_BASE}
      brandSub="ADMIN PANEL"
      title="Admin"
      storagePrefix="ewf_admin"
      help={{ href: "mailto:info@ewfpro.com" }}
      account={{ href: `${ADMIN_BASE}/pengaturan-akun` }}
    >
      {children}
    </AppShell>
  );
}