"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Check, Circle } from "lucide-react";
import { USER_BASE } from "@/lib/routes";
import { STATUS } from "../lamaran/status";
import { TYPE_LABEL } from "../lowongan/helpers";
import { useBeranda, type Load } from "./useBeranda";

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const formatDate = (iso: string) => dateFormat.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));

const linkClass =
  "text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand";

function Section({ title, href, action, children }: Readonly<{
  title: string;
  href: string;
  action: string;
  children: ReactNode;
}>) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        <Link href={href} className={linkClass}>{action}</Link>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white px-4 sm:px-5">{children}</div>
    </section>
  );
}

function Content<T>({ load, retry, children }: Readonly<{
  load: Load<T>;
  retry: () => void;
  children: (data: T) => ReactNode;
}>) {
  if (load.failed) {
    return (
      <p role="alert" className="py-5 text-sm text-slate-600">
        Data belum bisa dimuat.{" "}
        <button type="button" onClick={retry} className={linkClass}>Coba lagi</button>
      </p>
    );
  }
  if (load.data === undefined) {
    return (
      <div aria-label="Memuat" className="animate-pulse space-y-3 py-5">
        <div className="h-4 w-2/3 rounded bg-slate-100" />
        <div className="h-4 w-1/3 rounded bg-slate-100" />
      </div>
    );
  }
  return <>{children(load.data)}</>;
}

const Empty = ({ children }: Readonly<{ children: ReactNode }>) => (
  <p className="py-5 text-sm text-slate-500">{children}</p>
);

function Donut({ percent }: Readonly<{ percent: number }>) {
  const value = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <div
      role="img"
      aria-label={`Kelengkapan profil ${value} persen`}
      className="relative mx-auto h-32 w-32"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" className="stroke-slate-100" />
        {value > 0 && (
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            strokeWidth="12"
            pathLength={100}
            strokeDasharray={`${value} 100`}
            className="stroke-brand transition-[stroke-dasharray] duration-700 motion-reduce:transition-none"
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-2xl font-extrabold text-ink">{value}%</span>
        <span className="text-xs text-slate-500">lengkap</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { greeting, profile, applications, schedule, jobs, retry } = useBeranda();

  const name = profile.data?.name.trim();
  const completeness = profile.data?.completeness;
  const needsProfile = completeness ? !completeness.ready : false;
  const applied = new Set(applications.data?.map((a) => a.job?.id));

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            {greeting}{name ? `, ${name}` : ""}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            {needsProfile
              ? "Lengkapi profil Anda agar bisa mulai melamar."
              : "Pantau lamaran dan jadwal Anda dari sini."}
          </p>
        </div>
        <Link
          href={needsProfile ? `${USER_BASE}/profil` : `${USER_BASE}/lowongan`}
          className="rounded-md bg-brand px-5 py-3 text-center text-sm font-bold text-white hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {needsProfile ? "Lengkapi profil" : "Cari lowongan"}
        </Link>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          <Section title="Lamaran terbaru" href={`${USER_BASE}/lamaran-saya`} action="Lihat semua">
            <Content load={applications} retry={retry}>
              {(list) =>
                list.length === 0 ? (
                  <Empty>Belum ada lamaran. Pilih lowongan yang sesuai untuk memulai.</Empty>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {list.slice(0, 3).map((a) => (
                      <li key={a.id} className="py-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-ink">{a.job?.title ?? "Lowongan tidak tersedia"}</p>
                          <span className={`rounded px-2 py-1 text-xs font-semibold ${STATUS[a.status].badge}`}>
                            {STATUS[a.status].label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Dikirim {formatDate(a.applied_at)}</p>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{STATUS[a.status].note}</p>
                      </li>
                    ))}
                  </ul>
                )
              }
            </Content>
          </Section>

          <Section title="Lowongan terbuka" href={`${USER_BASE}/lowongan`} action="Lihat semua">
            <Content load={jobs} retry={retry}>
              {(list) => {
                const open = list.filter((j) => j.is_open && !j.is_full && !applied.has(j.id)).slice(0, 4);
                return open.length === 0 ? (
                  <Empty>Belum ada lowongan baru untuk Anda saat ini.</Empty>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {open.map((j) => (
                      <li key={j.id}>
                        <Link href={`${USER_BASE}/lowongan/${j.id}`} className="group block py-4">
                          <p className="font-semibold text-ink group-hover:text-brand">{j.title}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {TYPE_LABEL[j.type]}{j.location ? `, ${j.location}` : ""}. Ditutup {formatDate(j.deadline)}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                );
              }}
            </Content>
          </Section>
        </div>

        <aside className="min-w-0 space-y-8">
          <Section title="Jadwal interview" href={`${USER_BASE}/jadwal`} action="Detail">
            <Content load={schedule} retry={retry}>
              {({ active }) => {
                const next = active
                  .filter((i) => !i.is_past)
                  .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
                if (!next) return <Empty>Belum ada jadwal interview.</Empty>;
                return (
                  <div className="space-y-1 py-4 text-sm text-slate-600">
                    <p className="font-semibold text-ink">{formatDate(next.date)}</p>
                    <p>{next.time} sampai {next.end_time} WIB</p>
                    <p>{next.job?.title}</p>
                    {/^https?:\/\//.test(next.location) ? (
                      <a href={next.location} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        Buka tautan interview
                      </a>
                    ) : (
                      <p className="break-words">{next.location}</p>
                    )}
                  </div>
                );
              }}
            </Content>
          </Section>

          <Section title="Profil Anda" href={`${USER_BASE}/profil`} action="Ubah">
            <Content load={profile} retry={retry}>
              {({ completeness: c }) => (
                <div className="py-4">
                  <Donut percent={c.percent} />
                  <ul className="mt-5 space-y-2 text-sm text-slate-600">
                    {c.items.map((item) => (
                      <li key={item.key} className="flex items-center gap-2">
                        {item.done ? (
                          <Check size={16} aria-label="Selesai" className="shrink-0 text-green-600" />
                        ) : (
                          <Circle size={16} aria-label="Belum" className="shrink-0 text-slate-300" />
                        )}
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Content>
          </Section>
        </aside>
      </div>
    </div>
  );
}