"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "../laporan/laporan.css";
import "../eksekutif/eksekutif.css";
import "./whatif.css";
import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Save, X } from "lucide-react";
import { formatNumber, formatSigned } from "@/lib/format";
import { fetchKpi } from "../eksekutif/api";
import ExecFilterBar from "../eksekutif/ExecFilterBar";
import { defaultFilters } from "../eksekutif/filters";
import type { ExecFilters, KpiResponse } from "../eksekutif/types";
import { fetchOptions } from "../pelamar/api";
import type { JobOption } from "../pelamar/types";
import { createScenario, deleteScenario, fetchScenarios, type SavedScenario } from "./api";
import { baselineFrom, defaultAssumptions, simulate, type Assumptions, type Outcome } from "./model";

const MAX_SCENARIOS = 3;

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const idr = (v: number | null) => (v == null ? "–" : rupiah.format(v));
const num = (v: number) => formatNumber(v, 0);
const pc = (v: number | null) => (v == null ? "–" : `${formatNumber(v, 1)}%`);

function diff(cur: number, base: number, fmt: (n: number) => string) {
  const d = cur - base;

  return Math.abs(d) < 0.5 ? "Sama dengan baseline" : `${d > 0 ? "+" : "−"}${fmt(Math.abs(d))} dari baseline`;
}

type Scenario = { id?: number; name: string; out: Outcome };

const ROWS: [string, (o: Outcome) => string][] = [
  ["Pertumbuhan pelamar", (o) => `${formatSigned(o.assumptions.growthPct, 0)}%`],
  ["Lolos screening", (o) => pc(o.assumptions.screenRate)],
  ["Lolos ke interview", (o) => pc(o.assumptions.interviewRate)],
  ["Diterima dari interview", (o) => pc(o.assumptions.hireRate)],
  ["Biaya per pelamar", (o) => idr(o.assumptions.costPerApplicant)],
  ["Biaya per interview", (o) => idr(o.assumptions.costPerInterview)],
  ["Pelamar", (o) => num(o.applicants)],
  ["Interview", (o) => num(o.interviewed)],
  ["Diterima", (o) => num(o.hired)],
  ["Total biaya", (o) => idr(o.cost)],
  ["Biaya per hire", (o) => idr(o.costPerHire)],
  ["Cakupan kuota", (o) => pc(o.quotaCoverage)],
];

type SliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
};

function Slider({ id, label, value, min, max, step, format, onChange }: Readonly<SliderProps>) {
  return (
    <div className="wi-slider">
      <label htmlFor={id}>
        {label}
        <output htmlFor={id}>{format(value)}</output>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function Simulator({ kpi }: Readonly<{ kpi: KpiResponse }>) {
  const base = useMemo(() => baselineFrom(kpi), [kpi]);
  const initial = useMemo(() => defaultAssumptions(base), [base]);
  const baseline = useMemo(() => simulate(base, initial), [base, initial]);
  const [a, setA] = useState<Assumptions>(initial);
  const [saved, setSaved] = useState<SavedScenario[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const out = useMemo(() => simulate(base, a), [base, a]);
  const set = (patch: Partial<Assumptions>) => setA((p) => ({ ...p, ...patch }));

  // Skenario tersimpan milik admin ini untuk periode dan filter yang sama
  const context = useMemo(
    () => ({ from: kpi.period.from, to: kpi.period.to, type: kpi.filters.type || null, job_id: kpi.filters.job_id ?? null }),
    [kpi],
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchScenarios(context, controller.signal)
      .then((rows) => !controller.signal.aborted && setSaved(rows))
      .catch((e: Error) => !controller.signal.aborted && e.name !== "AbortError" && setNotice(e.message));

    return () => controller.abort();
  }, [context]);

  async function save() {
    if (busy || saved.length >= MAX_SCENARIOS) return;

    const used = new Set(saved.map((s) => s.name));
    const name = ["A", "B", "C"].map((c) => `Skenario ${c}`).find((n) => !used.has(n)) ?? `Skenario ${saved.length + 1}`;

    setBusy(true);
    setNotice(null);

    try {
      const row = await createScenario(context, name, a);
      setSaved((s) => [...s, row]);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Skenario gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (busy) return;

    setBusy(true);
    setNotice(null);

    try {
      await deleteScenario(id);
      setSaved((s) => s.filter((x) => x.id !== id));
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Skenario gagal dihapus.");
    } finally {
      setBusy(false);
    }
  }

  const funnel: [string, number, number][] = [
    ["Pelamar", out.applicants, baseline.applicants],
    ["Lolos screening", out.screened, baseline.screened],
    ["Interview", out.interviewed, baseline.interviewed],
    ["Diterima", out.hired, baseline.hired],
  ];
  const peak = Math.max(1, ...funnel.flatMap(([, cur, old]) => [cur, old]));
  const columns: Scenario[] = [
    { name: "Baseline", out: baseline },
    ...saved.map((s) => ({ id: s.id, name: s.name, out: simulate(base, s.assumptions) })),
  ];

  if (base.applicants === 0) {
    return <div className="rp-note" role="status">Belum ada pelamar pada periode ini, jadi simulasi belum punya angka dasar. Ubah periode atau jalankan seeder dan ETL.</div>;
  }

  return (
    <>
      <div className="rp-stats ex-kpis">
        <div className="rp-stat" data-s="diterima">
          <div className="rp-stat-label"><i className="rp-dot" aria-hidden="true" />Diterima (proyeksi)</div>
          <div className="rp-stat-num">{num(out.hired)}</div>
          <div className="rp-stat-sub">{diff(out.hired, baseline.hired, num)}</div>
        </div>
        <div className="rp-stat">
          <div className="rp-stat-label">Total biaya</div>
          <div className="rp-stat-num wi-money">{idr(out.cost)}</div>
          <div className="rp-stat-sub">{diff(out.cost, baseline.cost, idr)}</div>
        </div>
        <div className="rp-stat">
          <div className="rp-stat-label">Biaya per hire</div>
          <div className="rp-stat-num wi-money">{idr(out.costPerHire)}</div>
          <div className="rp-stat-sub">
            {out.costPerHire != null && baseline.costPerHire != null ? diff(out.costPerHire, baseline.costPerHire, idr) : "Belum ada yang diterima"}
          </div>
        </div>
        <div className="rp-stat">
          <div className="rp-stat-label">Cakupan kuota</div>
          <div className="rp-stat-num">{pc(out.quotaCoverage)}</div>
          <div className="rp-stat-sub">Diterima ÷ total kuota ({num(base.quota)})</div>
        </div>
      </div>

      <div className="wi-grid">
        <div className="rp-panel">
          <div className="rp-panel-head">
            <div>
              <h2>Asumsi</h2>
              <p>Geser slider, hasil berubah langsung. Posisi awal = kondisi nyata periode ini.</p>
            </div>
            <button type="button" className="rp-btn ghost" onClick={() => setA(initial)}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
          <div className="wi-controls">
            <Slider id="wi-growth" label="Pertumbuhan pelamar" value={a.growthPct} min={-50} max={200} step={5} format={(v) => `${formatSigned(v, 0)}%`} onChange={(growthPct) => set({ growthPct })} />
            <Slider id="wi-screen" label="Lolos screening" value={a.screenRate} min={0} max={100} step={0.1} format={(v) => pc(v)} onChange={(screenRate) => set({ screenRate })} />
            <Slider id="wi-interview" label="Lolos ke interview" value={a.interviewRate} min={0} max={100} step={0.1} format={(v) => pc(v)} onChange={(interviewRate) => set({ interviewRate })} />
            <Slider id="wi-hire" label="Diterima dari interview" value={a.hireRate} min={0} max={100} step={0.1} format={(v) => pc(v)} onChange={(hireRate) => set({ hireRate })} />
            <Slider id="wi-cost-a" label="Biaya per pelamar" value={a.costPerApplicant} min={0} max={500_000} step={5_000} format={idr} onChange={(costPerApplicant) => set({ costPerApplicant })} />
            <Slider id="wi-cost-i" label="Biaya per interview" value={a.costPerInterview} min={0} max={1_000_000} step={10_000} format={idr} onChange={(costPerInterview) => set({ costPerInterview })} />
          </div>
        </div>

        <div className="rp-panel">
          <div className="rp-panel-head">
            <div>
              <h2>Funnel simulasi</h2>
              <p>Dibandingkan dengan kondisi nyata periode ini</p>
            </div>
            <div className="ex-legend">
              <span><i className="ex-sw main" /> Simulasi</span>
              <span><i className="ex-sw old" /> Baseline</span>
            </div>
          </div>
          <ul className="wi-funnel">
            {funnel.map(([label, cur, old]) => (
              <li key={label}>
                <div className="rp-bd-row">
                  <span className="rp-bd-label">{label}</span>
                  <span className="rp-bd-value"><strong>{num(cur)}</strong><small>baseline {num(old)}</small></span>
                </div>
                <span className="wi-bar" aria-hidden="true"><span className="old" style={{ width: `${(old / peak) * 100}%` }} /></span>
                <span className="wi-bar" aria-hidden="true"><span className="cur" style={{ width: `${(cur / peak) * 100}%` }} /></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rp-panel">
        <div className="rp-panel-head">
          <div>
            <h2>Bandingkan skenario</h2>
            <p>Simpan hingga {MAX_SCENARIOS} skenario untuk periode dan filter ini. Skenario tersimpan di akun Anda dan tetap ada setelah halaman dimuat ulang.</p>
          </div>
          <button type="button" className="rp-btn" onClick={save} disabled={busy || saved.length >= MAX_SCENARIOS}>
            <Save size={15} aria-hidden="true" /> {busy ? "Memproses…" : "Simpan skenario"}
          </button>
        </div>
        {notice && <div className="lw-error rp-alert" role="alert">{notice}</div>}
        <div className="lw-scroll">
          <table className="lw-table rp-table ex-table">
            <thead>
              <tr>
                <th>Indikator</th>
                {columns.map((c) => (
                  <th key={c.name} className="ex-r">
                    {c.name}
                    {c.id !== undefined && (
                      <button type="button" className="wi-x" aria-label={`Hapus ${c.name}`} disabled={busy} onClick={() => c.id !== undefined && remove(c.id)}>
                        <X size={13} aria-hidden="true" />
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, get]) => (
                <tr key={label}>
                  <td>{label}</td>
                  {columns.map((c) => <td key={c.name} className="ex-r rp-num">{get(c.out)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

type Result = { key: string; data?: KpiResponse; error?: string };

export default function WhatIfPage() {
  const [filters, setFilters] = useState<ExecFilters>(defaultFilters);
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const key = JSON.stringify(filters);
  const loading = result?.key !== key;
  const kpi = loading ? null : (result?.data ?? null);
  const dirty = key !== JSON.stringify(defaultFilters());

  useEffect(() => {
    fetchOptions().then(setJobs).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const k = JSON.stringify(filters);

    fetchKpi(filters, controller.signal)
      .then((data) => !controller.signal.aborted && setResult({ key: k, data }))
      .catch((e: Error) => !controller.signal.aborted && setResult({ key: k, error: e.message }));

    return () => controller.abort();
  }, [filters]);

  function changeFilters(patch: Partial<ExecFilters>) {
    setFilters((f) => {
      const next = { ...f, ...patch };

      if (!next.from || !next.to) return f;
      if (patch.type !== undefined && patch.type !== f.type) next.job = "";

      return next;
    });
  }

  // Ganti periode/filter = angka dasar baru, jadi simulator dibuat ulang dan skenario tersimpan dimuat ulang sesuai periode dan filter
  const simulatorKey = kpi ? `${kpi.period.from}|${kpi.period.to}|${kpi.filters.type}|${kpi.filters.job_id}|${kpi.data_as_of}` : "";

  return (
    <section className="shell-page rp ex wi">
      <div className="lw-head">
        <div>
          <h1>Simulasi What-If</h1>
          <p>Coba asumsi pertumbuhan pelamar, tingkat lolos, dan biaya, lalu lihat dampaknya pada jumlah diterima dan biaya per hire.</p>
        </div>
        <div className="rp-actions">
          <span className="rp-meta">Angka dasar dari KPI periode yang dipilih</span>
        </div>
      </div>

      {!loading && result?.error && <div className="lw-error rp-alert" role="alert">{result.error}</div>}

      <ExecFilterBar filters={filters} jobs={jobs} dirty={dirty} onChange={changeFilters} onReset={() => setFilters(defaultFilters())} />

      {loading && <div className="rp-note" aria-busy="true">Memuat angka dasar…</div>}
      {kpi && <Simulator key={simulatorKey} kpi={kpi} />}
    </section>
  );
}