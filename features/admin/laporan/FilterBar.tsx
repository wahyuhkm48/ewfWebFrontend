"use client";

import { RotateCcw, Search } from "lucide-react";
import DatePicker from "@/components/ui/DatePicker";
import Select from "@/components/ui/Select";
import { STATUS_OPTIONS, type JobOption, type ListParams } from "../pelamar/types";
import { PRESETS, activePreset, presetRange } from "./report";
import type { ServerFilters } from "./types";

const TYPE_OPTIONS: { value: ListParams["type"]; label: string }[] = [
  { value: "", label: "Semua tipe" },
  { value: "kerja", label: "Kerja" },
  { value: "magang", label: "Magang" },
];

const STATUS_FILTER: { value: ListParams["status"]; label: string }[] = [
  { value: "", label: "Semua status" },
  ...STATUS_OPTIONS,
];

const SOURCE_FILTER: { value: ListParams["source"]; label: string }[] = [
  { value: "", label: "Semua sumber" },
  { value: "user", label: "Pendaftar" },
  { value: "manual", label: "Manual" },
];

type Props = {
  filters: ServerFilters;
  search: string;
  jobs: JobOption[];
  dirty: boolean;
  onSearch: (value: string) => void;
  onChange: (patch: Partial<ServerFilters>) => void;
  onReset: () => void;
};

export default function FilterBar({ filters, search, jobs, dirty, onSearch, onChange, onReset }: Readonly<Props>) {
  const jobOptions = [{ value: "", label: "Semua posisi" }, ...jobs.map((j) => ({ value: String(j.id), label: j.title }))];
  const preset = activePreset(filters.from, filters.to);
  const presetIndex = PRESETS.findIndex((p) => p.id === preset);

  return (
    <div className="rp-panel rp-filters" role="search" aria-label="Filter laporan">
      <div className="pl-row">
        <div className="lw-search" style={{ flex: "1 1 240px" }}>
          <Search size={16} aria-hidden="true" />
          <input
            className="lw-input"
            type="search"
            placeholder="Cari nama atau email pelamar…"
            aria-label="Cari pelamar"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        <div className="lw-ui pl-w-md">
          <Select ariaLabel="Filter posisi" value={filters.job} options={jobOptions} onChange={(job) => onChange({ job })} />
        </div>
        <div className="lw-ui pl-w-sm">
          <Select ariaLabel="Filter tipe" value={filters.type} options={TYPE_OPTIONS} onChange={(type) => onChange({ type })} />
        </div>
        <div className="lw-ui pl-w-sm">
          <Select ariaLabel="Filter status" value={filters.status} options={STATUS_FILTER} onChange={(status) => onChange({ status })} />
        </div>
        <div className="lw-ui pl-w-sm">
          <Select ariaLabel="Filter sumber" value={filters.source} options={SOURCE_FILTER} onChange={(source) => onChange({ source })} />
        </div>
      </div>

      <div className="pl-row">
        <span className="pl-label">Periode</span>
        <div
          className="rp-presets"
          role="group"
          aria-label="Periode cepat"
          style={{ "--n": PRESETS.length, "--i": Math.max(presetIndex, 0) } as React.CSSProperties}
        >
          <i className="rp-slider" data-on={presetIndex >= 0} aria-hidden="true" />
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="rp-preset"
              aria-pressed={preset === p.id}
              onClick={() => onChange(presetRange(p))}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="lw-ui pl-w-sm">
          <DatePicker
            ariaLabel="Tanggal mulai"
            placeholder="Dari tanggal"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(from) => onChange({ from })}
          />
        </div>
        <span className="pl-sep">–</span>
        <div className="lw-ui pl-w-sm">
          <DatePicker
            ariaLabel="Tanggal akhir"
            placeholder="Sampai tanggal"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(to) => onChange({ to })}
          />
        </div>
        <button type="button" className="rp-btn ghost" onClick={onReset} disabled={!dirty}>
          <RotateCcw size={15} aria-hidden="true" /> Reset filter
        </button>
      </div>
    </div>
  );
}