"use client";

import "./shell.css";
import { useEffect, useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import AppSidebar, { type SidebarAccount, type SidebarHelp } from "./AppSidebar";
import { usePersisted } from "./usePersisted";
import type { ShellNavItem } from "./nav";

type Theme = "light" | "dark";
type Side = "wide" | "rail";

const THEMES: readonly Theme[] = ["light", "dark"];
const SIDES: readonly Side[] = ["wide", "rail"];

type Props = {
  nav: ShellNavItem[];
  homeHref: string;
  /** Teks kecil di bawah logo, mis. "ADMIN PANEL" */
  brandSub: string;
  /** Judul di topbar mobile */
  title: string;
  /** Awalan kunci localStorage, mis. "ewf_admin" → ewf_admin_theme, ewf_admin_side */
  storagePrefix: string;
  help: SidebarHelp;
  account: SidebarAccount;
  /** Tampilkan tombol Mode Terang/Gelap */
  themeToggle?: boolean;
  /** Header khusus di atas konten (opsional) */
  header?: ReactNode;
  children: ReactNode;
};

export default function AppShell({
  nav,
  homeHref,
  brandSub,
  title,
  storagePrefix,
  help,
  account,
  themeToggle = true,
  header,
  children,
}: Readonly<Props>) {
  const [storedTheme, setTheme] = usePersisted<Theme>(`${storagePrefix}_theme`, "light", THEMES);
  const [side, setSide] = usePersisted<Side>(`${storagePrefix}_side`, "wide", SIDES);
  const [mobileOpen, setMobileOpen] = useState(false);

  const theme: Theme = themeToggle ? storedTheme : "light";

  // Esc menutup drawer di mobile
  useEffect(() => {
    if (!mobileOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <div className="app-shell" data-theme={theme}>
      <div
        className="shell-overlay"
        data-open={mobileOpen}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <AppSidebar
        nav={nav}
        homeHref={homeHref}
        brandSub={brandSub}
        title={title}
        help={help}
        account={account}
        collapsed={side === "rail"}
        theme={theme}
        mobileOpen={mobileOpen}
        onToggleCollapsed={() => setSide(side === "rail" ? "wide" : "rail")}
        onToggleTheme={themeToggle ? () => setTheme(theme === "dark" ? "light" : "dark") : undefined}
        onNavigate={() => setMobileOpen(false)}
      />

      <div className="shell-main">
        <header className="shell-topbar">
          <button
            type="button"
            className="shell-menu-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu"
            aria-expanded={mobileOpen}
          >
            <Menu size={20} />
          </button>
          <span>{title}</span>
        </header>

        {header}

        <div className="shell-content">{children}</div>
      </div>
    </div>
  );
}