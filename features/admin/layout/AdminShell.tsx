"use client";

import type { ReactNode } from "react";
import AppShell from "@/features/shared/shell/AppShell";
import { adminNav } from "./nav";

export default function AdminShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AppShell
      nav={adminNav}
      homeHref="/admin"
      brandSub="ADMIN PANEL"
      title="Admin"
      storagePrefix="ewf_admin"
      help={{ href: "mailto:info@ewfpro.com" }}
    >
      {children}
    </AppShell>
  );
}