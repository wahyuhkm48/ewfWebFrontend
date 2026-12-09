"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "./audit.css";
import { useEffect, useState } from "react";
import { Activity, CalendarDays, CheckCircle2, Download, Eye, RotateCcw, Search, UsersRound, XCircle } from "lucide-react";
import DatePicker from "@/components/ui/DatePicker";
import Select from "@/components/ui/Select";
import HistoryPagination from "@/features/shared/components/HistoryPagination";
import { downloadXlsx } from "../laporan/export";
import { shiftDays, todayISO } from "../laporan/report";
import AuditDetail from "./AuditDetail";
import { fetchAudit, fetchAuditExport, formatTime, type AuditLog, type AuditResponse, type Filters } from "./api";

const EMPTY: Filters = { q: "", role: "", action: "", status: "", from: "", to: "" };
const HEADERS = ["Waktu", "Pengguna", "Role", "Aktivitas", "Modul", "Deskripsi", "Alamat IP", "Status"];
const opt = (value: string, label: string) => ({ value, label });
const ROLES = [opt("", "Semua role"), opt("admin", "Admin"), opt("user", "User")];
const ACTIONS = [opt("", "Semua aktivitas"), ...["login", "logout", "create", "update", "delete", "export"].map((a) => opt(a, a))];
const STATUSES = [opt("", "Semua status"), opt("success", "Berhasil"), opt("failed", "Gagal")];
const PERIODS = [opt("", "Pilih periode"), opt("0", "Hari ini"), opt("6", "7 hari terakhir"), opt("29", "30 hari terakhir")];
const CARDS = [
  ["total", "Total Aktivitas", Activity],
  ["today", "Hari Ini", CalendarDays],
  ["success", "Berhasil", CheckCircle2],
  ["failed", "Gagal", XCircle],
  ["users", "Pengguna", UsersRound],
] as const;

const toRow = (l: AuditLog) => [
  formatTime(l.created_at), l.actor_name ?? l.actor_email ?? "-", l.role ?? "-", l.action,
  l.module, l.description, l.ip_address ?? "-", l.status === "success" ? "Berhasil" : "Gagal",
];

function saveCsv(name: string, rows: string[][]) {
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([`\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function AuditLogPage() {
  const [search, setSearch] = useState("");
  const [params, setParams] = useState({ ...EMPTY, page: 1, per_page: 10 });
  const [result, setResult] = useState<{ key: string; data?: AuditResponse; error?: string }>({ key: "" });
  const [selected, setSelected] = useState<AuditLog | null>(null);
  const [notice, setNotice] = useState("");
  const key = JSON.stringify(params);

  useEffect(() => {
    const timer = setTimeout(() => {
      setParams((p) => (p.q === search ? p : { ...p, q: search, page: 1 }));
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    fetchAudit(JSON.parse(key))
      .then((data) => !cancelled && setResult({ key, data }))
      .catch((e: Error) => !cancelled && setResult({ key, error: e.message }));
    return () => { cancelled = true; };
  }, [key]);

  const loading = result.key !== key;
  const data = loading ? undefined : result.data;
  const apply = (next: Partial<Filters>) => setParams((p) => ({ ...p, ...next, page: 1 }));
  const reset = () => { setSearch(""); apply(EMPTY); };
  const period = PERIODS.find((p) => p.value && params.to === todayISO() && params.from === shiftDays(todayISO(), -Number(p.value)))?.value ?? "";
  const dirty = !!search || Object.keys(EMPTY).some((k) => params[k as keyof Filters]);

  async function exportAs(type: "csv" | "xlsx") {
    setNotice("Menyiapkan file…");
    try {
      const { q, role, action, status, from, to } = params;
      const rows = (await fetchAuditExport({ q, role, action, status, from, to })).map(toRow);
      const name = `audit-log-${todayISO()}.${type}`;
      if (type === "csv") saveCsv(name, [HEADERS, ...rows]);
      else await downloadXlsx(name, { name: "Audit Log", columns: HEADERS.map((header) => ({ header, width: 16 })), rows });
      setNotice(`${rows.length} catatan diekspor.`);
    } catch {
      setNotice("Ekspor gagal. Silakan coba lagi.");
    }
  }

  return (
    <section className="shell-page au">
      <div className="lw-head">
        <div>
          <h1>Audit Log</h1>
          <p>Pantau dan telusuri aktivitas pengguna dalam sistem.</p>
          <p role="status">{notice}</p>
        </div>
        <div className="au-actions">
          <button type="button" className="lw-btn ghost" onClick={() => exportAs("csv")}><Download size={18} /> CSV</button>
          <button type="button" className="lw-btn" onClick={() => exportAs("xlsx")}><Download size={18} /> Export Excel</button>
        </div>
      </div>

      <div className="lw-stats">
        {CARDS.map(([id, label, Icon]) => (
          <div key={id} className="lw-card">
            <div className="lw-card-top">
              {label}
              <span className="lw-card-icon"><Icon size={18} /></span>
            </div>
            {data ? <div className="lw-num">{data.stats[id]}</div> : <div className="lw-skel" style={{ width: 56, height: 36, marginTop: 14 }} />}
          </div>
        ))}
      </div>

      <div className="lw-panel">
        <div className="pl-toolbar">
          <div className="pl-row">
            <div className="lw-search" style={{ flex: "1 1 240px" }}>
              <Search size={16} />
              <input className="lw-input" aria-label="Cari aktivitas" placeholder="Cari nama, email, deskripsi, modul…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="lw-ui pl-w-sm"><Select<string> ariaLabel="Filter role" value={params.role} options={ROLES} onChange={(role) => apply({ role })} /></div>
            <div className="lw-ui pl-w-sm"><Select<string> ariaLabel="Filter aktivitas" value={params.action} options={ACTIONS} onChange={(action) => apply({ action })} /></div>
            <div className="lw-ui pl-w-sm"><Select<string> ariaLabel="Filter status" value={params.status} options={STATUSES} onChange={(status) => apply({ status })} /></div>
          </div>
          <div className="pl-row">
            <span className="pl-label">Periode</span>
            <div className="lw-ui pl-w-sm">
              <Select<string> ariaLabel="Periode cepat" value={period} options={PERIODS} onChange={(d) => apply(d ? { from: shiftDays(todayISO(), -Number(d)), to: todayISO() } : { from: "", to: "" })} />
            </div>
            <div className="lw-ui pl-w-sm"><DatePicker ariaLabel="Dari tanggal" value={params.from} max={params.to || undefined} onChange={(from) => apply({ from })} /></div>
            <span className="pl-sep">–</span>
            <div className="lw-ui pl-w-sm"><DatePicker ariaLabel="Sampai tanggal" value={params.to} min={params.from || undefined} onChange={(to) => apply({ to })} /></div>
            {dirty && <button type="button" className="lw-btn sm ghost" onClick={reset}><RotateCcw size={14} /> Reset filter</button>}
          </div>
        </div>

        {!loading && result.error && <div className="lw-error" role="alert">{result.error}</div>}

        <div className="lw-scroll" aria-busy={loading}>
          <table className="lw-table au-table">
            <thead>
              <tr>
                <th>Pengguna</th>
                {["Waktu", "Aktivitas", "Keterangan", "Alamat IP", "Status", "Aksi"].map((h) => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {loading && [0, 1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  {[160, 120, 70, 180, 90, 70, 32].map((width, col) => (
                    <td key={col}><div className="lw-skel" style={{ width }} /></td>
                  ))}
                </tr>
              ))}
              {data?.data.map((log) => {
                const name = log.actor_name ?? log.actor_email ?? "?";
                return (
                  <tr key={log.id}>
                    <td>
                      <div className="pl-who">
                        <span className="pl-avatar" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
                        <div>
                          <div className="lw-title">{name} <span className="lw-loc">{log.role}</span></div>
                          <div className="pl-contact">{log.actor_email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{formatTime(log.created_at)}</td>
                    <td><span className="au-badge" data-a={log.action}>{log.action}</span></td>
                    <td><div className="lw-title">{log.module}</div><div className="lw-loc">{log.description}</div></td>
                    <td>{log.ip_address ?? "–"}</td>
                    <td>
                      <span className="pl-badge" data-s={log.status === "success" ? "diterima" : "ditolak"}>
                        {log.status === "success" ? "Berhasil" : "Gagal"}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="lw-icon-btn" onClick={() => setSelected(log)} aria-label={`Lihat detail aktivitas ${log.id}`} title="Lihat detail">
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data?.total === 0 && <div className="lw-empty">Belum ada aktivitas yang cocok.</div>}
        </div>

        {data && data.total > 0 && (
          <div className="pl-pager lw-ui">
            <span>Menampilkan {data.from}–{data.to} dari {data.total} aktivitas</span>
            {data.last_page > 1 && <HistoryPagination current={data.current_page} last={data.last_page} onChange={(page) => setParams((p) => ({ ...p, page }))} />}
          </div>
        )}
      </div>

      {selected && <AuditDetail log={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}