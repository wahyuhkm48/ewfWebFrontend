"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, MessageCircle } from "lucide-react";
import { ApiError } from "@/lib/api";
import { whatsappUrl } from "@/lib/contact";
import { formatDate } from "@/lib/format";
import { USER_BASE } from "@/lib/routes";
import { fetchJob, messageOf } from "./api";
import { TONE_STYLE, TYPE_LABEL, deadlineInfo } from "./helpers";
import TypeTag from "./TypeTag";
import type { Job } from "./types";

type State = { id: string; job?: Job; notFound?: boolean; error?: string };

const backHref = `${USER_BASE}/lowongan`;

function BackLink() {
  return (
    <Link
      href={backHref}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-ink"
    >
      <ArrowLeft size={16} /> Semua lowongan
    </Link>
  );
}

function Row({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-semibold text-ink">{value}</dd>
    </div>
  );
}

export default function JobDetail({ id }: Readonly<{ id: string }>) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchJob(id, controller.signal)
      .then((job) => {
        if (!controller.signal.aborted) setState({ id, job });
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setState({ id, notFound: e instanceof ApiError && e.status === 404, error: messageOf(e) });
      });

    return () => controller.abort();
  }, [id]);

  if (!state || state.id !== id) {
    return (
      <section role="status">
        <span className="sr-only">Memuat lowongan…</span>
        <div aria-hidden="true" className="animate-pulse">
          <div className="h-4 w-32 rounded bg-slate-200" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="h-80 rounded-2xl bg-white" />
            <div className="h-64 rounded-2xl bg-white" />
          </div>
        </div>
      </section>
    );
  }

  if (!state.job) {
    return (
      <section>
        <BackLink />
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="font-display text-base font-bold text-ink">
            {state.notFound ? "Lowongan ini tidak ditemukan" : "Lowongan belum bisa dimuat"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {state.notFound
              ? "Mungkin lowongannya sudah dihapus atau tautannya keliru. Lihat posisi lain yang masih tersedia."
              : state.error}
          </p>
          <Link
            href={backHref}
            className="mt-5 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
          >
            Lihat semua lowongan
          </Link>
        </div>
      </section>
    );
  }

  const job = state.job;
  const info = deadlineInfo(job);
  const waLink = whatsappUrl(
    `Halo Equityworld Futures, saya tertarik dengan posisi "${job.title}" (${TYPE_LABEL[job.type]}). Boleh saya tahu informasi lebih lanjut?`,
  );

  return (
    <section>
      <BackLink />

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <TypeTag type={job.type} />
            {job.is_new && job.is_open && <span className="text-xs font-semibold text-brand">Baru</span>}
          </div>

          <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
            {job.title}
          </h1>

          {job.location && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin size={15} className="shrink-0" />
              {job.location}
            </p>
          )}

          <hr className="my-6 border-slate-100" />

          <h2 className="font-display text-base font-bold text-ink">Tentang posisi ini</h2>
          {job.description ? (
            <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{job.description}</p>
          ) : (
            <p className="mt-3 text-[15px] leading-7 text-slate-500">
              Rincian posisi ini belum ditambahkan. Silakan hubungi kami untuk informasi lebih lanjut.
            </p>
          )}
        </article>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-6">
          <h2 className="font-display text-base font-bold text-ink">Ringkasan</h2>

          <dl className="mt-2 divide-y divide-slate-100 text-sm">
            <Row label="Tipe" value={TYPE_LABEL[job.type]} />
            <Row label="Lokasi" value={job.location ?? "Belum ditentukan"} />
            <Row label="Batas lamaran" value={formatDate(job.deadline, { long: true })} />
            <Row label="Kuota" value={`${job.quota} pelamar`} />
          </dl>

          <p className={`mt-3 text-sm font-medium ${TONE_STYLE[info.tone]}`}>{info.text}</p>

          {job.is_open ? (
            <>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:brightness-110"
              >
                <MessageCircle size={17} />
                Tanya via WhatsApp
              </a>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Tim kami siap membantu menjawab pertanyaan seputar posisi ini.
              </p>
            </>
          ) : (
            <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-600">
              Lowongan ini sudah ditutup.{" "}
              <Link href={backHref} className="font-semibold text-brand hover:underline">
                Lihat posisi lain
              </Link>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}