"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import Select from "@/components/ui/Select";
import SlidingTabs from "@/components/ui/SlidingTabs";
import { USER_BASE } from "@/lib/routes";
import { fetchMyApplications } from "../lamaran/api";
import { fetchProfile } from "../profil/api";
import { fetchOpenJobs, messageOf } from "./api";
import JobCard from "./JobCard";
import JobSkeletons from "./JobSkeletons";
import Pager from "./Pager";
import type { Job, JobType } from "./types";
import { useSettled } from "./useSettled";

type Tab = "semua" | JobType;
type Sort = "terbaru" | "segera-tutup";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; jobs: Job[]; total: number };

const PAGE_SIZE = 12; // habis dibagi 2 dan 3 kolom, jadi grid selalu rapi
const FILTER_DELAY_MS = 300; // jeda singkat agar skeleton terlihat saat filter berubah

const TABS: { value: Tab; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "kerja", label: "Kerja" },
  { value: "magang", label: "Magang" },
];

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: "terbaru", label: "Urutkan: Terbaru" },
  { value: "segera-tutup", label: "Urutkan: Segera ditutup" },
];

export default function JobBoard() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("semua");
  const [sort, setSort] = useState<Sort>("terbaru");
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLDivElement>(null);
  // Kesiapan melamar dan lowongan yang sudah dilamar. Bila gagal dimuat, hanya banner dan lencana yang tidak tampil.
  const [me, setMe] = useState<{ ready: boolean; appliedIds: number[] } | null>(null);

  // Ambil semua lowongan terbuka satu kali. Setelah itu semua filter berjalan di browser.
  useEffect(() => {
    const controller = new AbortController();

    fetchOpenJobs(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setLoad({ status: "ready", jobs: res.data, total: res.meta.total });
        }
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setLoad({ status: "error", message: messageOf(e) });
      });

    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchProfile(), fetchMyApplications()])
      .then(([profile, applications]) => {
        if (cancelled) return;
        setMe({
          ready: profile.completeness.ready,
          appliedIds: applications.flatMap((a) => (a.job ? [a.job.id] : [])),
        });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  const jobs = load.status === "ready" ? load.jobs : null;

  // Kontrol langsung berubah, daftar baru diperbarui setelah jeda singkat.
  // Selama jeda itu skeleton ditampilkan. Saat mengetik, jeda ini juga berfungsi sebagai debounce.
  const criteria = useMemo(() => ({ q, tab, sort, page }), [q, tab, sort, page]);
  const applied = useSettled(criteria, FILTER_DELAY_MS);
  const settling = applied !== criteria;
  const term = applied.q.trim().toLowerCase();

  const visible = useMemo(() => {
    if (!jobs) return [];

    const list = jobs.filter(
      (j) =>
        (applied.tab === "semua" || j.type === applied.tab) &&
        (!term ||
          j.title.toLowerCase().includes(term) ||
          (j.location ?? "").toLowerCase().includes(term)),
    );

    return list.sort(
      applied.sort === "segera-tutup"
        ? (a, b) => a.days_left - b.days_left || b.id - a.id
        : (a, b) => b.id - a.id,
    );
  }, [jobs, applied.tab, term, applied.sort]);

  const lastPage = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(applied.page, lastPage);
  const from = (current - 1) * PAGE_SIZE;
  const pageItems = visible.slice(from, from + PAGE_SIZE);

  const countOf = (t: Tab) =>
    jobs ? (t === "semua" ? jobs.length : jobs.filter((j) => j.type === t).length) : null;

  const goToPage = (p: number) => {
    setPage(p);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reset = () => {
    setQ("");
    setTab("semua");
    setPage(1);
  };

  let subtitle = "Memuat posisi yang tersedia…";
  if (jobs) {
    subtitle =
      jobs.length > 0
        ? `${jobs.length} posisi sedang dibuka. Temukan yang paling cocok untuk Anda.`
        : "Belum ada posisi yang dibuka saat ini.";
  }

  // Teks saat hasil kosong, menyesuaikan penyebabnya
  const tabLabel = (TABS.find((t) => t.value === applied.tab)?.label ?? "").toLowerCase();
  let emptyTitle = `Belum ada lowongan ${tabLabel} saat ini`;
  let emptyText = "Silakan lihat tipe lain, atau cek kembali dalam beberapa hari.";
  if (jobs && jobs.length === 0) {
    emptyTitle = "Belum ada lowongan yang dibuka";
    emptyText = "Posisi baru akan muncul di sini begitu dibuka. Silakan cek kembali dalam beberapa hari.";
  } else if (term) {
    emptyTitle = "Belum ada yang cocok dengan pencarian Anda";
    emptyText = "Coba kata kunci lain, atau tampilkan semua tipe lowongan.";
  }

  return (
    <section>
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
          Lowongan
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
      </header>

      {me && !me.ready && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-ink">Lengkapi profil Anda agar bisa melamar</p>
            <p className="mt-0.5 text-sm text-slate-600">
              Isi data diri dan pendidikan, lalu unggah CV. Cukup sekali, berlaku untuk semua lowongan.
            </p>
          </div>
          <Link
            href={`${USER_BASE}/profil`}
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
          >
            Lengkapi profil
          </Link>
        </div>
      )}

      {/* Pencarian, tipe, urutan */}
      <div className="shell-ui mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Cari posisi atau lokasi…"
            aria-label="Cari lowongan"
            className="w-full rounded-xl border border-softgrey bg-white py-2.5 pl-10 pr-9 text-[13px] font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 hover:border-muted/40 focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setPage(1);
              }}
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
          options={TABS.map((t) => {
            const n = countOf(t.value);
            return {
              value: t.value,
              label: (
                <>
                  {t.label}
                  {n !== null && (
                    <span
                      className={`ml-1.5 text-xs font-medium transition-colors duration-300 ${
                        tab === t.value ? "text-brand" : "text-muted/70"
                      }`}
                    >
                      {n}
                    </span>
                  )}
                </>
              ),
            };
          })}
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
        {load.status === "error" ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-ink">Lowongan belum bisa dimuat</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{load.message}</p>
            <button
              type="button"
              onClick={() => {
                setLoad({ status: "loading" });
                setAttempt((n) => n + 1);
              }}
              className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              Coba lagi
            </button>
          </div>
        ) : load.status === "loading" || settling ? (
          <JobSkeletons />
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center">
            <p className="font-display text-base font-bold text-ink">{emptyTitle}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{emptyText}</p>
            {load.jobs.length > 0 && (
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
              Menampilkan {from + 1}–{from + pageItems.length} dari {visible.length} lowongan
            </p>

            {/* key berubah saat tab/urutan/halaman berganti, sehingga kartu muncul bergantian lagi */}
            <div
              key={`${applied.tab}|${applied.sort}|${current}`}
              className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
            >
              {pageItems.map((job, i) => (
                <JobCard key={job.id} job={job} index={i} applied={me?.appliedIds.includes(job.id)} />
              ))}
            </div>

            <Pager page={current} last={lastPage} onChange={goToPage} />

            {load.total > load.jobs.length && (
              <p className="mt-4 text-center text-xs text-slate-400">
                Menampilkan {load.jobs.length} lowongan terbaru dari {load.total} yang dibuka.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}