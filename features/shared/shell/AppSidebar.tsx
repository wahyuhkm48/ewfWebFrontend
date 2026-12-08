"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, CircleHelp, Loader2, LogOut, Moon, Settings, Sun } from "lucide-react";
import { logout } from "@/features/auth/api";
import { isActive, type ShellNavItem } from "./nav";

export type SidebarHelp = { href: string; label?: string };
export type SidebarAccount = { href: string; label?: string };

type Props = {
  nav: ShellNavItem[];
  homeHref: string;
  brandSub: string;
  title: string;
  help: SidebarHelp;
  account: SidebarAccount;
  collapsed: boolean;
  theme: "light" | "dark";
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  /** Kosongkan untuk menyembunyikan tombol Mode Tampilan */
  onToggleTheme?: () => void;
  onNavigate: () => void;
};

const order = (i: number) => ({ "--i": i }) as CSSProperties;
const isExternal = (href: string) => /^(mailto:|https?:)/.test(href);

export default function AppSidebar({
  nav,
  homeHref,
  brandSub,
  title,
  help,
  account,
  collapsed,
  theme,
  mobileOpen,
  onToggleCollapsed,
  onToggleTheme,
  onNavigate,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  const activeIndex = nav.findIndex((item) => isActive(pathname, item));
  const helpLabel = help.label ?? "Bantuan";
  const helpActive = !isExternal(help.href) && isActive(pathname, { href: help.href });

  const accountLabel = account.label ?? "Pengaturan Akun";
  const accountActive = isActive(pathname, { href: account.href });

  const helpStart = nav.length + 1;
  const accountIndex = helpStart + 1;
  const themeIndex = helpStart + 2;
  const logoutIndex = helpStart + (onToggleTheme ? 3 : 2);

  const signOut = async () => {
    if (leaving) return;
    setLeaving(true);
    await logout(); // cabut token di server, lalu hapus sesi di browser
    router.replace("/masuk");
  };

  const helpInner = (
    <>
      <span className="shell-ico">
        <CircleHelp size={20} strokeWidth={1.9} />
      </span>
      <span className="shell-label">{helpLabel}</span>
      <span className="shell-tip" aria-hidden="true">
        {helpLabel}
      </span>
    </>
  );

  return (
    <aside
      className="shell-side"
      data-collapsed={collapsed}
      data-open={mobileOpen}
      aria-label={`Navigasi ${title}`}
    >
      <div className="shell-panel" aria-hidden="true" />

      <button
        type="button"
        className="shell-handle"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        aria-expanded={!collapsed}
      >
        <ChevronLeft size={15} />
      </button>

      <Link href={homeHref} className="shell-brand" style={order(0)} onClick={onNavigate}>
        <Image src="/images/logoewf.webp" alt="" width={40} height={40} />
        <span className="shell-brand-text">
          <b>EQUITYWORLD</b>
          <i>{brandSub}</i>
        </span>
      </Link>

      <nav className="shell-nav" aria-label="Menu utama">
        <span
          aria-hidden="true"
          className="shell-indicator"
          data-hidden={activeIndex < 0}
          style={{ "--s-active": Math.max(activeIndex, 0) } as CSSProperties}
        />

        {nav.map(({ label, href, icon: Icon }, i) => {
          const active = i === activeIndex;

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              data-active={active}
              className="shell-item"
              style={order(i + 1)}
            >
              <span className="shell-ico">
                <Icon size={20} strokeWidth={active ? 2.2 : 1.9} />
              </span>
              <span className="shell-label">{label}</span>
              <span className="shell-tip" aria-hidden="true">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="shell-foot">
        {isExternal(help.href) ? (
          <a href={help.href} className="shell-item" style={order(helpStart)}>
            {helpInner}
          </a>
        ) : (
          <Link
            href={help.href}
            onClick={onNavigate}
            aria-current={helpActive ? "page" : undefined}
            data-active={helpActive}
            className="shell-item"
            style={order(helpStart)}
          >
            {helpInner}
          </Link>
        )}

        <Link
          href={account.href}
          onClick={onNavigate}
          aria-current={accountActive ? "page" : undefined}
          data-active={accountActive}
          className="shell-item"
          style={order(accountIndex)}
        >
          <span className="shell-ico">
            <Settings size={20} strokeWidth={1.9} />
          </span>
          <span className="shell-label">{accountLabel}</span>
          <span className="shell-tip" aria-hidden="true">
            {accountLabel}
          </span>
        </Link>

        {onToggleTheme && (
          <button
            type="button"
            role="switch"
            aria-checked={theme === "dark"}
            className="shell-item"
            style={order(themeIndex)}
            onClick={onToggleTheme}
          >
            <span className="shell-ico shell-ico-swap">
              <Sun className="sun" size={20} strokeWidth={1.9} />
              <Moon className="moon" size={20} strokeWidth={1.9} />
            </span>
            <span className="shell-label">
              <span>Mode Tampilan</span>
              <span className="shell-switch" aria-hidden="true" />
            </span>
            <span className="shell-tip" aria-hidden="true">
              Mode {theme === "dark" ? "Gelap" : "Terang"}
            </span>
          </button>
        )}

        <button
          type="button"
          data-tone="danger"
          className="shell-item"
          style={order(logoutIndex)}
          onClick={signOut}
          disabled={leaving}
        >
          <span className="shell-ico">
            {leaving ? (
              <Loader2 className="shell-spin" size={20} />
            ) : (
              <LogOut size={20} strokeWidth={1.9} />
            )}
          </span>
          <span className="shell-label">{leaving ? "Keluar…" : "Keluar"}</span>
          <span className="shell-tip" aria-hidden="true">
            Keluar
          </span>
        </button>
      </div>
    </aside>
  );
}