"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, MapPin, UserRound } from "lucide-react";
import { dateParts, formatRange } from "@/features/shared/datetime";
import { formatDate } from "@/lib/format";
import { USER_BASE } from "@/lib/routes";
import TypeTag from "../lowongan/TypeTag";
import Skel from "../ui/Skel";
import { fetchMySchedule } from "./api";
import type { MyInterview, MySchedule as Schedule } from "./types";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: Schedule };

const isWeb = (url: string) => /^https?:\/\//i.test(url);
const mapsUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

function ActiveCard({ item }: Readonly<{ item: MyInterview }>) {
  const d = dateParts(item.date);
  const online = item.mode === "online";

  return (
    <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:gap-5 sm:p-6">
      <div
        className={`grid h-20 w-16 shrink-0 place-items-center content-center rounded-2xl text-center ${
          item.is_past ? "bg-slate-100 text-slate-500" : "bg-brand/10 text-brand"
        }`}
        aria-label={`${d.weekday}, ${d.day} ${d.month} ${d.year}`}
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide">{d.weekday.slice(0, 3)}</span>
        <strong className="font-display text-2xl leading-none">{d.day}</strong>
        <span className="text-xs font-semibold">{d.month}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {item.job && <TypeTag type={item.job.type} />}
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
              online ? "bg-blue-50 text-blue-700" : "bg-orange-50 text-orange-700"
            }`}
          >
            {online ? "Online" : "Tatap muka"}
          </span>
          {item.is_past && <span className="text-xs font-semibold text-red-600">Sudah lewat</span>}
        </div>

        <h2 className="mt-2.5 font-display text-[1.05rem] font-bold leading-snug text-ink">
          Interview {item.job ? `· ${item.job.title}` : ""}
        </h2>

        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2.5">
            <Clock size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {d.weekday}, {formatDate(item.date, { long: true })} · {formatRange(item.time, item.end_time)}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="min-w-0 break-words">{online ? "Via tautan meeting di bawah" : item.location}</span>
          </li>
          {item.interviewer && (
            <li className="flex items-start gap-2.5">
              <UserRound size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>Pewawancara: {item.interviewer}</span>
            </li>
          )}
        </ul>

        {item.notes && (
          <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-[13px] leading-5 text-slate-600">
            <span className="font-semibold text-ink">Catatan dari tim:</span> {item.notes}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          {online && isWeb(item.location) && (
            <a
              href={item.location}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              Buka tautan meeting
            </a>
          )}
          {!online && (
            <a
              href={mapsUrl(item.location)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Lihat di peta
            </a>
          )}
        </div>

        {item.is_past && (
          <p className="mt-3 text-xs text-slate-500">
            Waktu interview sudah lewat. Hubungi tim kami bila ada kendala.
          </p>
        )}
      </div>
    </li>
  );
}

export default function MySchedule() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchMySchedule()
      .then((data) => !cancelled && setLoad({ status: "ready", data }))
      .catch((e: Error) => !cancelled && setLoad({ status: "error", message: e.message }));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const data = load.status === "ready" ? load.data : null;

  return (
    <section>
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">Jadwal</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {data && data.active.length > 0
            ? `${data.active.length} jadwal interview menanti Anda. Waktu ditampilkan dalam WIB.`
            : "Jadwal interview dari lamaran Anda akan muncul di sini."}
        </p>
      </header>

      <div className="mt-6 space-y-8">
        {load.status === "loading" && (
          <div className="space-y-4" role="status">
            <span className="sr-only">Memuat jadwal…</span>
            {[0, 1].map((i) => (
              <div key={i} aria-hidden="true" className="flex animate-pulse gap-5 rounded-2xl border border-slate-200 bg-white p-6">
                <Skel className="h-20 w-16 shrink-0 rounded-2xl" />
                <div className="flex-1">
                  <Skel className="h-5 w-32 rounded-md" />
                  <Skel className="mt-3.5 h-5 w-2/3" />
                  <Skel className="mt-3 h-4 w-3/4" />
                  <Skel className="mt-2 h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {load.status === "error" && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-ink">Jadwal belum bisa dimuat</p>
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

        {data && data.active.length === 0 && data.history.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center">
            <p className="font-display text-base font-bold text-ink">Belum ada jadwal interview</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Jadwal muncul di sini setelah lamaran Anda lolos tahap screening dan tim kami menentukan waktunya.
            </p>
            <Link
              href={`${USER_BASE}/lamaran-saya`}
              className="mt-5 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              Lihat Lamaran Saya
            </Link>
          </div>
        )}

        {data && data.active.length > 0 && (
          <div>
            <h2 className="mb-3 text-sm font-semibold text-slate-500">Akan datang</h2>
            <ul className="space-y-4">
              {data.active.map((item) => (
                <ActiveCard key={item.id} item={item} />
              ))}
            </ul>
          </div>
        )}

        {data && data.history.length > 0 && (
          <div>
            <h2 className="mb-3 text-sm font-semibold text-slate-500">Riwayat</h2>
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {data.history.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{h.job?.title ?? "Interview"}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(h.date)} · {formatRange(h.time, h.end_time)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      h.status === "selesai" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                    }`}
                  >
                    {h.status === "selesai" ? "Selesai" : "Dibatalkan"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}