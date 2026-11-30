"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Circle, MessageCircle } from "lucide-react";
import { DOCUMENT_LABEL } from "@/features/shared/documents";
import { USER_BASE } from "@/lib/routes";
import { fetchMyApplications } from "../lamaran/api";
import type { MyApplication } from "../lamaran/types";
import { fetchProfile } from "../profil/api";
import type { ProfileData } from "../profil/types";
import ApplyDialog from "./ApplyDialog";
import { ApplyPanelSkeleton } from "./DetailSkeletons";
import type { Job } from "./types";

type State = { jobId: number; profile?: ProfileData; applications?: MyApplication[] };

export default function ApplyPanel({ job, waLink }: Readonly<{ job: Job; waLink: string }>) {
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchProfile(), fetchMyApplications()])
      .then(([profile, applications]) => !cancelled && setState({ jobId: job.id, profile, applications }))
      .catch(() => !cancelled && setState({ jobId: job.id }));

    return () => {
      cancelled = true;
    };
  }, [job.id, attempt]);

  const whatsapp = (
    <>
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
      >
        <MessageCircle size={17} aria-hidden="true" />
        Tanya via WhatsApp
      </a>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Tim kami siap membantu menjawab pertanyaan seputar posisi ini.
      </p>
    </>
  );

  if (!state || state.jobId !== job.id) return <ApplyPanelSkeleton />;

  const { profile, applications } = state;

  // Persyaratan gagal dimuat: jalur melamar tetap ada, server yang memeriksa saat lamaran dikirim
  if (!profile || !applications) {
    const reload = () => {
      setState(null);
      setAttempt((n) => n + 1);
    };

    return (
      <div className="mt-5">
        <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
          Persyaratan belum bisa diperiksa sekarang.{" "}
          <button type="button" onClick={reload} className="font-semibold text-brand hover:underline">
            Coba lagi
          </button>
        </p>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 w-full rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:brightness-110"
        >
          Lamar Sekarang
        </button>

        {whatsapp}

        {open && (
          <ApplyDialog
            job={job}
            onClose={() => setOpen(false)}
            onApplied={() => {
              setOpen(false);
              reload();
            }}
          />
        )}
      </div>
    );
  }

  if (applications.some((a) => a.job?.id === job.id)) {
    return (
      <div className="mt-5">
        <div className="rounded-xl bg-green-50 px-4 py-3.5 text-sm leading-6 text-green-800">
          <p className="font-semibold">Lamaran Anda sudah terkirim.</p>
          <p>
            Pantau perkembangannya di{" "}
            <Link href={`${USER_BASE}/lamaran-saya`} className="font-semibold underline">
              Lamaran Saya
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  if (job.is_full) {
    return (
      <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-600">
        Kuota pelamar untuk posisi ini sudah penuh.
      </div>
    );
  }

  const have = new Set(profile.documents.map((d) => d.type));
  const profileOk = profile.completeness.items
    .filter((i) => i.required && i.key !== "cv")
    .every((i) => i.done);

  const requirements = [
    { label: "Profil lengkap (telepon, kota, dan pendidikan)", done: profileOk },
    ...job.required_documents.map((t) => ({ label: DOCUMENT_LABEL[t], done: have.has(t) })),
  ];
  const ready = requirements.every((r) => r.done);

  return (
    <div className="mt-5">
      <p className="text-[13px] font-semibold text-ink">Sebelum melamar</p>
      <ul className="mt-2.5 space-y-2">
        {requirements.map((r) => (
          <li key={r.label} className="flex items-start gap-2.5 text-sm">
            {r.done ? (
              <Check size={16} className="mt-0.5 shrink-0 text-green-600" aria-hidden="true" />
            ) : (
              <Circle size={16} className="mt-0.5 shrink-0 text-slate-300" aria-hidden="true" />
            )}
            <span className={r.done ? "text-slate-700" : "text-slate-500"}>{r.label}</span>
          </li>
        ))}
      </ul>

      {ready ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-5 w-full rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:brightness-110"
        >
          Lamar Sekarang
        </button>
      ) : (
        <Link
          href={`${USER_BASE}/profil`}
          className="mt-5 block rounded-xl bg-brand px-4 py-3 text-center text-sm font-bold text-white transition hover:brightness-110"
        >
          Lengkapi profil dulu
        </Link>
      )}

      {whatsapp}

      {open && (
        <ApplyDialog
          job={job}
          onClose={() => setOpen(false)}
          onApplied={(application) => {
            setOpen(false);
            setState({ jobId: job.id, profile, applications: [application, ...applications] });
          }}
        />
      )}
    </div>
  );
}