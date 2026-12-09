"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "../audit/audit.css";
import "./beranda.css";
import Link from "next/link";
import { BriefcaseBusiness, CalendarClock, Inbox, UsersRound } from "lucide-react";
import { ADMIN_BASE } from "@/lib/routes";
import { formatTime } from "../audit/api";
import { useBerandaAdmin } from "./useBerandaAdmin";

const day = new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" });
const Skel = ({ height = 16 }: Readonly<{ height?: number }>) => <div className="lw-skel" style={{ width: "100%", height }} />;

export default function BerandaAdmin() {
  const { name, applicants, jobs, board, activity, failedLogins, errors, retry } = useBerandaAdmin();
  const a = applicants?.stats;
  const peak = Math.max(1, ...(a?.last7.map((d) => d.count) ?? []));

  const cards = [
    { label: "Total Pelamar", value: a?.total, sub: a && `${a.today} masuk hari ini`, href: "pelamar", Icon: UsersRound },
    { label: "Menunggu Ditinjau", value: a?.baru, sub: a && `${a.screening} sedang screening`, href: "pelamar", Icon: Inbox },
    { label: "Lowongan Dibuka", value: jobs?.stats.open, sub: jobs && `dari ${jobs.stats.total} lowongan`, href: "lowongan", Icon: BriefcaseBusiness },
    { label: "Interview Aktif", value: board?.stats.active, sub: board && `${board.stats.today} hari ini`, href: "jadwal-interview", Icon: CalendarClock },
  ];
  const todos = [
    { count: a?.baru, text: "pelamar baru belum ditinjau", href: "pelamar" },
    { count: board?.stats.queue, text: "pelamar menunggu jadwal interview", href: "jadwal-interview" },
    { count: jobs?.stats.closing_soon, text: "lowongan ditutup dalam 7 hari", href: "lowongan" },
    { count: failedLogins, text: "percobaan masuk gagal hari ini", href: "audit-log" },
  ];
  const todoLoading = todos.some((t) => t.count === undefined) && errors.length === 0;
  const open = todos.filter((t) => t.count);

  return (
    <section className="shell-page bd">
      <div className="lw-head">
        <div>
          <h1>Dashboard</h1>
          <p>Selamat datang kembali{name ? `, ${name}` : ""}. Berikut ringkasan rekrutmen saat ini.</p>
        </div>
        <Link href={`${ADMIN_BASE}/lowongan/baru`} className="lw-btn">Tambah Lowongan</Link>
      </div>

      {errors.length > 0 && (
        <div className="lw-error" role="alert">
          Gagal memuat: {errors.join(", ")}. <button type="button" className="bd-link" onClick={retry}>Coba lagi</button>
        </div>
      )}

      <div className="bd-cards">
        {cards.map(({ label, value, sub, href, Icon }) => (
          <Link key={label} href={`${ADMIN_BASE}/${href}`} className="lw-card">
            <div className="lw-card-top">{label}<span className="lw-card-icon"><Icon size={18} /></span></div>
            {value === undefined ? <Skel height={40} /> : <><div className="lw-num">{value}</div><div className="lw-sub">{sub}</div></>}
          </Link>
        ))}
      </div>

      <div className="bd-grid">
        <div className="lw-panel bd-box">
          <h2>Pelamar masuk, 7 hari terakhir</h2>
          {!a ? <Skel height={160} /> : (
            <ul className="bd-chart">
              {a.last7.map((d) => (
                <li key={d.date} title={`${d.date}: ${d.count} pelamar`}>
                  <b>{d.count}</b>
                  <span style={{ height: `${(d.count / peak) * 120}px` }} />
                  <small>{day.format(new Date(`${d.date}T00:00:00Z`))}</small>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lw-panel bd-box">
          <h2>Perlu tindakan</h2>
          {todoLoading ? <Skel height={120} /> : open.length === 0 ? (
            <p className="lw-sub">{errors.length ? "Sebagian data belum bisa dimuat." : "Tidak ada yang perlu ditindaklanjuti."}</p>
          ) : (
            <ul className="bd-todo">
              {open.map((t) => (
                <li key={t.text}><Link href={`${ADMIN_BASE}/${t.href}`}><b>{t.count}</b> {t.text}</Link></li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lw-panel">
        <div className="bd-head">
          <h2>Aktivitas terbaru</h2>
          <Link href={`${ADMIN_BASE}/audit-log`} className="bd-link">Lihat Audit Log</Link>
        </div>
        <div className="lw-scroll">
          <table className="lw-table">
            <thead><tr>{["Pengguna", "Aktivitas", "Keterangan", "Waktu", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {!activity && !errors.includes("aktivitas") && [0, 1, 2].map((row) => (
                <tr key={row}>{[0, 1, 2, 3, 4].map((col) => <td key={col}><Skel /></td>)}</tr>
              ))}
              {activity?.data.map((log) => (
                <tr key={log.id}>
                  <td><div className="lw-title">{log.actor_name ?? log.actor_email ?? "–"}</div><div className="lw-loc">{log.role}</div></td>
                  <td><span className="au-badge" data-a={log.action}>{log.action}</span></td>
                  <td>{log.description}</td>
                  <td>{formatTime(log.created_at)}</td>
                  <td><span className="pl-badge" data-s={log.status === "success" ? "diterima" : "ditolak"}>{log.status === "success" ? "Berhasil" : "Gagal"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {activity?.total === 0 && <div className="lw-empty">Belum ada aktivitas.</div>}
        </div>
      </div>
    </section>
  );
}