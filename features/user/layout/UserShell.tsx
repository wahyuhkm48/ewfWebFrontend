"use client";

import type { ReactNode } from "react";
import AppShell from "@/features/shared/shell/AppShell";
import UserHeader from "./UserHeader";
import { userNav } from "./nav";

export default function UserShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AppShell
      nav={userNav}
      homeHref="/dashboard"
      brandSub="MEMBER AREA"
      title="Member Area"
      storagePrefix="ewf_user"
      help={{ href: "/dashboard/bantuan" }}
      themeToggle={false}
      header={<UserHeader />}
    >
      <div className="mx-auto max-w-[1440px]">{children}</div>
    </AppShell>
  );
}