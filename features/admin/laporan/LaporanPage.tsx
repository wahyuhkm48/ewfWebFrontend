"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "./laporan.css";
import { useEffect, useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { fetchOptions } from "../pelamar/api";
import type { JobOption } from "../pelamar/types";
import { fetchReport } from "./api";
import ApplicantTable from "./ApplicantTable";
import { downloadXlsx } from "@/lib/xlsx";
import { applicantsSheet, recapSheet } from "./export";
import FilterBar from "./FilterBar";
import RecapTable from "./RecapTable";
import {
  buildRecap,
  buildTrend,
  matchesSearch,
  sortApplicants,
  sortRecap,
  summarize,
  todayISO,
  toggleSort,
} from "./report";
import StatusBreakdown from "./StatusBreakdown";
import SummaryCards from "./SummaryCards";
import TrendChart from "./TrendChart";
import type { DetailKey, FetchedReport, RecapKey, ReportTab, ServerFilters, Sort } from "./types";

const EMPTY_FILTERS: ServerFilters = { job: "", type: "", status: "", source: "", from: "", to: "" };

type Result = { key: string; data?: FetchedReport; error?: string; at?: Date };

const stamp = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default function LaporanPage() {
  const [filters, setFilters] = useState<ServerFilters>(EMPTY_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [jobs, setJobs] = useState<JobOption[]>([]);

  const [tab, setTab] = useState<ReportTab>("rincian");
  const [detailSort, setDetailSort] = useState<Sort<DetailKey>>({ key: "date", dir: "desc" });
  const [recapSort, setRecapSort] = useState<Sort<RecapKey>>({ key: "total", dir: "desc" });
  const [detailPage, setDetailPage] = useState(1);
  const [recapPage, setRecapPage] = useState(1);

  const key = JSON.stringify({ filters, reload });
  const loading = result?.key !== key;
  const data = result?.data;
  const dirty = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS) || searchInput !== "";

  // Daftar posisi untuk dropdown filter
  useEffect(() => {
    fetchOptions()
      .then(setJobs)
      .catch(() => {});
  }, []);

  // Debounce pencarian (dilakukan di browser, tanpa permintaan baru)
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setDetailPage(1);
      setRecapPage(1);
    }, 250);

    return () => clearTimeout(t);
  }, [searchInput]);

  // Ambil seluruh data yang cocok dengan filter server
  useEffect(() => {
    const controller = new AbortController();
    const k = JSON.stringify({ filters, reload });

    fetchReport(filters, controller.signal)
      .then((d) => !controller.signal.aborted && setResult({ key: k, data: d, at: new Date() }))
      .catch((e: Error) => !controller.signal.aborted && setResult({ key: k, error: e.message }));

    return () => controller.abort();
  }, [filters, reload]);

  const rows = useMemo(() => (data ? data.rows.filter((a) => matchesSearch(a, search)) : null), [data, search]);
  const summary = useMemo(() => (rows ? summarize(rows) : null), [rows]);
  const trend = useMemo(() => buildTrend(rows ?? [], filters.from, filters.to), [rows, filters.from, filters.to]);
  const detailRows = useMemo(() => (rows ? sortApplicants(rows, detailSort) : null), [rows, detailSort]);
  const recapRows = useMemo(() => (rows ? sortRecap(buildRecap(rows), recapSort) : null), [rows, recapSort]);

  function changeFilters(patch: Partial<ServerFilters>) {
    setFilters((f) => ({ ...f, ...patch }));
    setDetailPage(1);
    setRecapPage(1);
  }

  function resetFilters() {
    setFilters(EMPTY_FILTERS);
    setSearchInput("");
    setSearch("");
    setDetailPage(1);
    setRecapPage(1);
  }

  async function exportReport() {
    if (!detailRows || !recapRows) return;

    const date = todayISO();

    try {
      if (tab === "rincian") {
        await downloadXlsx(`laporan-pelamar-${date}.xlsx`, applicantsSheet(detailRows));
      } else {
        await downloadXlsx(`laporan-rekap-posisi-${date}.xlsx`, recapSheet(recapRows));
      }
    } catch {
      window.alert("Gagal membuat file Excel. Silakan coba lagi.");
    }
  }

  const hasData = !!rows && rows.length > 0;
  const tabs: { id: ReportTab; label: string; count: number | null }[] = [
    { id: "rincian", label: "Rincian pelamar", count: loading ? null : (rows?.length ?? null) },
    { id: "posisi", label: "Rekap per posisi", count: loading ? null : (recapRows?.length ?? null) },
  ];

  return (
    <section className="shell-page rp">
      <div className="lw-head">
        <div>
          <h1>Laporan</h1>
          <p>Rekap lowongan, pelamar, dan hasil seleksi per periode.</p>
        </div>

        <div className="rp-actions">
          {result?.at && <span className="rp-meta">Data per {stamp.format(result.at)} WIB</span>}
          <button
            type="button"
            className="rp-btn ghost icon"
            onClick={() => setReload((n) => n + 1)}
            disabled={loading}
            aria-label="Muat ulang data"
            title="Muat ulang data"
          >
            <RefreshCw size={16} className={loading ? "rp-spin" : undefined} aria-hidden="true" />
          </button>
          <button type="button" className="rp-btn" onClick={exportReport} disabled={loading || !hasData}>
            <Download size={16} aria-hidden="true" /> Export Laporan
          </button>
        </div>
      </div>

      <FilterBar
        filters={filters}
        search={searchInput}
        jobs={jobs}
        dirty={dirty}
        onSearch={setSearchInput}
        onChange={changeFilters}
        onReset={resetFilters}
      />

      {result?.error && (
        <div className="lw-error rp-alert" role="alert">
          <span>{result.error}</span>
          <button type="button" className="rp-link" onClick={() => setReload((n) => n + 1)}>
            Coba lagi
          </button>
        </div>
      )}

      {data?.truncated && (
        <div className="rp-note" role="status">
          Laporan memuat {formatNumber(data.rows.length, 0)} dari {formatNumber(data.total, 0)} pelamar. Persempit
          periode atau filter agar seluruh data ikut terhitung.
        </div>
      )}

      <SummaryCards summary={summary} loading={loading} />

      <div className="rp-charts">
        <TrendChart buckets={trend.buckets} granularity={trend.granularity} loading={loading} />
        <StatusBreakdown summary={summary} loading={loading} />
      </div>

      <div className="rp-panel rp-table-panel">
        <div className="rp-tabs" role="tablist" aria-label="Jenis laporan">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`rp-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="rp-tabpanel"
              className="rp-tab"
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.count !== null && <span className="rp-count">{formatNumber(t.count, 0)}</span>}
            </button>
          ))}
        </div>

        <div id="rp-tabpanel" role="tabpanel" aria-labelledby={`rp-tab-${tab}`}>
          {tab === "rincian" ? (
            <ApplicantTable
              rows={loading ? null : result?.error && !data ? [] : detailRows}
              sort={detailSort}
              page={detailPage}
              filtered={dirty}
              onSort={(k, dir) => {
                setDetailSort((s) => toggleSort(s, k, dir));
                setDetailPage(1);
              }}
              onPage={setDetailPage}
              onReset={resetFilters}
            />
          ) : (
            <RecapTable
              rows={loading ? null : result?.error && !data ? [] : recapRows}
              sort={recapSort}
              page={recapPage}
              filtered={dirty}
              onSort={(k, dir) => {
                setRecapSort((s) => toggleSort(s, k, dir));
                setRecapPage(1);
              }}
              onPage={setRecapPage}
              onReset={resetFilters}
            />
          )}
        </div>
      </div>
    </section>
  );
}