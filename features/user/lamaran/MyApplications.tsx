"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { formatDate } from "@/lib/format";
import { USER_BASE } from "@/lib/routes";
import TypeTag from "../lowongan/TypeTag";
import { fetchMyApplications } from "./api";
import ApplicationsSkeleton from "./ApplicationsSkeleton";
import { STATUS, STEPS } from "./status";
import type { MyApplication } from "./types";

const GUIDE = [
  {
    title: "Lengkapi profil",
    text: "Isi data diri dan pendidikan, lalu unggah CV. Cukup sekali.",
    href: `${USER_BASE}/profil`,
    cta: "Buka profil",
  },
  {
    title: "Pilih lowongan",
    text: "Lihat posisi yang sedang dibuka dan baca persyaratannya.",
    href: `${USER_BASE}/lowongan`,
    cta: "Lihat lowongan",
  },
  {
    title: "Kirim lamaran",
    text: "Tekan Lamar di halaman lowongan. Statusnya akan muncul di sini.",
    href: null,
    cta: "",
  },
];

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: MyApplication[] };

export default function MyApplications() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchMyApplications()
      .then((items) => !cancelled && setLoad({ status: "ready", items }))
      .catch((e: Error) => !cancelled && setLoad({ status: "error", message: e.message }));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <section>
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
          Lamaran Saya
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {load.status === "ready" && load.items.length > 0
            ? `${load.items.length} lamaran yang sudah Anda kirim.`
            : "Pantau perkembangan setiap lamaran Anda di sini."}
        </p>
      </header>

      <div className="mt-6">
        {load.status === "loading" && <ApplicationsSkeleton />}

        {load.status === "error" && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-ink">Lamaran belum bisa dimuat</p>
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
        )}

        {load.status === "ready" && load.items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-ink">Anda belum melamar posisi apa pun</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Begini cara melamar di Equityworld Futures:
            </p>

            <ol className="mx-auto mt-6 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
              {GUIDE.map((s, i) => (
                <li key={s.title} className="rounded-xl border border-slate-200 bg-white p-4">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                    {i + 1}
                  </span>
                  <p className="mt-3 text-sm font-semibold text-ink">{s.title}</p>
                  <p className="mt-1 text-[13px] leading-5 text-slate-500">{s.text}</p>
                  {s.href && (
                    <Link href={s.href} className="mt-3 inline-block text-[13px] font-semibold text-brand hover:underline">
                      {s.cta}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}

        {load.status === "ready" && load.items.length > 0 && (
          <ul className="space-y-4">
            {load.items.map((a) => {
              const s = STATUS[a.status];

              return (
                <li key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      {a.job && <TypeTag type={a.job.type} />}
                      <h2 className="mt-2.5 font-display text-[1.05rem] font-bold leading-snug text-ink">
                        {a.job?.title ?? "Lowongan tidak tersedia"}
                      </h2>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                        {a.job?.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={14} aria-hidden="true" /> {a.job.location}
                          </span>
                        )}
                        <span>Dikirim {formatDate(a.applied_at)}</span>
                      </p>
                    </div>

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.badge}`}>{s.label}</span>
                  </div>

                  <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Tahapan lamaran">
                    {STEPS.map((label, i) => {
                      const reached = i <= s.step;
                      let color = reached ? "bg-brand" : "bg-slate-200";
                      if (i === 3 && reached) color = a.status === "ditolak" ? "bg-red-500" : "bg-green-500";

                      return (
                        <li key={label} aria-current={i === s.step ? "step" : undefined}>
                          <div className={`h-1.5 rounded-full ${color}`} />
                          <span className={`mt-1.5 block text-[11px] font-medium ${reached ? "text-ink" : "text-slate-400"}`}>
                            {label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>

                  <p className="mt-4 text-sm leading-6 text-slate-600">{s.note}</p>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                    {a.status === "interview" && (
                      <Link href={`${USER_BASE}/jadwal`} className="text-sm font-semibold text-brand hover:underline">
                        Lihat jadwal interview
                      </Link>
                    )}
                    {a.job && (
                      <Link
                        href={`${USER_BASE}/lowongan/${a.job.id}`}
                        className="text-sm font-semibold text-brand hover:underline"
                      >
                        Lihat lowongan
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}