"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import Select from "@/components/ui/Select";
import SlidingTabs from "@/components/ui/SlidingTabs";
import { fetchJobs, messageOf } from "./api";
import JobCard from "./JobCard";
import Pager from "./Pager";
import type { JobCounts, JobListResponse, ListParams } from "./types";

type Result = { key: string; data?: JobListResponse; error?: string };

type Tab = "semua" | Exclude<ListParams["type"], "">;

const TABS: { value: Tab; label: string; count: keyof JobCounts }[] = [
  { value: "semua", label: "Semua", count: "total" },
  { value: "kerja", label: "Kerja", count: "kerja" },
  { value: "magang", label: "Magang", count: "magang" },
];

const SORT_OPTIONS: { value: ListParams["sort"]; label: string }[] = [
  { value: "terbaru", label: "Urutkan: Terbaru" },
  { value: "segera-tutup", label: "Urutkan: Segera ditutup" },
];

export default function JobBoard() {
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("semua");
  const [sort, setSort] = useState<ListParams["sort"]>("terbaru");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const listTop = useRef<HTMLDivElement>(null);

  const type: ListParams["type"] = tab === "semua" ? "" : tab;
  const key = JSON.stringify({ q, type, sort, page, attempt });
  const loading = result?.key !== key;
  const data = result?.data;
  const counts = data?.counts;
  const filtered = q !== "" || type !== "";

  // Debounce pencarian
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(qInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [qInput]);

  // Ambil data; permintaan lama dibatalkan saat filter berubah
  useEffect(() => {
    const controller = new AbortController();

    fetchJobs({ page, q, type, sort }, controller.signal)
      .then((d) => {
        if (!controller.signal.aborted) setResult({ key, data: d });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setResult({ key, error: messageOf(e) });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const goToPage = (p: number) => {
    setPage(p);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reset = () => {
    setQInput("");
    setQ("");
    setTab("semua");
    setPage(1);
  };

  let subtitle = "Memuat posisi yang tersedia…";
  if (counts) {
    subtitle =
      counts.total > 0
        ? `${counts.total} posisi sedang dibuka. Temukan yang paling cocok untuk Anda.`
        : "Belum ada posisi yang dibuka saat ini.";
  }

  return (
    <section>
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
          Lowongan
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
      </header>

      {/* Pencarian, tipe, urutan */}
      <div className="shell-ui mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Cari posisi atau lokasi…"
            aria-label="Cari lowongan"
            className="w-full rounded-xl border border-softgrey bg-white py-2.5 pl-10 pr-9 text-[13px] font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 hover:border-muted/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
          {qInput && (
            <button
              type="button"
              onClick={() => setQInput("")}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-softgrey hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <SlidingTabs
          variant="field"
          fill
          ariaLabel="Tipe lowongan"
          value={tab}
          onChange={(v) => {
            setTab(v);
            setPage(1);
          }}
          options={TABS.map((t) => ({
            value: t.value,
            label: (
              <>
                {t.label}
                {counts && (
                  <span
                    className={`ml-1.5 text-xs font-medium transition-colors duration-300 ${
                      tab === t.value ? "text-brand" : "text-muted/70"
                    }`}
                  >
                    {counts[t.count]}
                  </span>
                )}
              </>
            ),
          }))}
        />

        <div className="w-full lg:w-56">
          <Select
            ariaLabel="Urutkan lowongan"
            value={sort}
            options={SORT_OPTIONS}
            onChange={(v) => {
              setSort(v);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Hasil */}
      <div ref={listTop} className="mt-6 scroll-mt-6">
        {result?.error ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-ink">Lowongan belum bisa dimuat</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{result.error}</p>
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              Coba lagi
            </button>
          </div>
        ) : !data ? (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3" role="status">
            <span className="sr-only">Memuat lowongan…</span>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} aria-hidden="true" className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
                <div className="h-5 w-16 rounded-md bg-slate-100" />
                <div className="mt-4 h-5 w-3/4 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-1/3 rounded bg-slate-100" />
                <div className="mt-4 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-5/6 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : data.data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center">
            <p className="font-display text-base font-bold text-ink">
              {filtered ? "Belum ada yang cocok dengan pencarian Anda" : "Belum ada lowongan yang dibuka"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {filtered
                ? "Coba kata kunci lain, atau tampilkan semua tipe lowongan."
                : "Posisi baru akan muncul di sini begitu dibuka. Silakan cek kembali dalam beberapa hari."}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={reset}
                className="mt-5 rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
              >
                Tampilkan semua lowongan
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-slate-500">
              Menampilkan {data.meta.from ?? 0}–{data.meta.to ?? 0} dari {data.meta.total} lowongan
            </p>
            <div
              key={result?.key}
              className={`grid gap-4 transition-opacity md:grid-cols-2 2xl:grid-cols-3 ${
                loading ? "opacity-60" : ""
              }`}
            >
              {data.data.map((job, i) => (
                <JobCard key={job.id} job={job} index={i} />
              ))}
            </div>
            <Pager page={data.meta.current_page} last={data.meta.last_page} onChange={goToPage} />
          </>
        )}
      </div>
    </section>
  );
}