"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { fetchJobs, messageOf } from "./api";
import JobCard from "./JobCard";
import Pager from "./Pager";
import type { JobCounts, JobListResponse, ListParams } from "./types";

type Result = { key: string; data?: JobListResponse; error?: string };

const TABS: { value: ListParams["type"]; label: string; count: keyof JobCounts }[] = [
  { value: "", label: "Semua", count: "total" },
  { value: "kerja", label: "Kerja", count: "kerja" },
  { value: "magang", label: "Magang", count: "magang" },
];

export default function JobBoard() {
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [type, setType] = useState<ListParams["type"]>("");
  const [sort, setSort] = useState<ListParams["sort"]>("terbaru");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const listTop = useRef<HTMLDivElement>(null);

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
    setType("");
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
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Cari posisi atau lokasi…"
            aria-label="Cari lowongan"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-10 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          {qInput && (
            <button
              type="button"
              onClick={() => setQInput("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-ink"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Tipe lowongan"
          className="inline-flex self-start rounded-xl bg-slate-200/70 p-1 lg:self-auto"
        >
          {TABS.map((t) => {
            const active = type === t.value;
            return (
              <button
                key={t.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setType(t.value);
                  setPage(1);
                }}
                className={`h-9 rounded-lg px-3.5 text-sm font-semibold transition ${
                  active ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"
                }`}
              >
                {t.label}
                {counts && (
                  <span className={`ml-1.5 text-xs font-medium ${active ? "text-brand" : "text-slate-400"}`}>
                    {counts[t.count]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as ListParams["sort"]);
              setPage(1);
            }}
            aria-label="Urutkan lowongan"
            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-4 pr-10 text-sm font-medium text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 lg:w-48"
          >
            <option value="terbaru">Terbaru</option>
            <option value="segera-tutup">Segera ditutup</option>
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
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
              className={`grid gap-4 transition-opacity md:grid-cols-2 2xl:grid-cols-3 ${
                loading ? "opacity-60" : ""
              }`}
            >
              {data.data.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            <Pager page={data.meta.current_page} last={data.meta.last_page} onChange={goToPage} />
          </>
        )}
      </div>
    </section>
  );
}