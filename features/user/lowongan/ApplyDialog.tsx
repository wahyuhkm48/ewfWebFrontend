"use client";

import { useEffect, useState } from "react";
import { applyToJob } from "../lamaran/api";
import type { MyApplication } from "../lamaran/types";
import type { Job } from "./types";

type Props = {
  job: Job;
  onClose: () => void;
  onApplied: (application: MyApplication) => void;
};

export default function ApplyDialog({ job, onClose, onApplied }: Readonly<Props>) {
  const [letter, setLetter] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Esc menutup dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      onApplied(await applyToJob(job.id, letter));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="apply-title" className="font-display text-lg font-bold text-ink">
          Lamar sebagai {job.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Profil dan dokumen Anda akan dikirim bersama lamaran ini. Pastikan datanya sudah yang terbaru.
        </p>

        <label htmlFor="cover-letter" className="mb-1.5 mt-5 block text-[13px] font-semibold text-ink">
          Surat lamaran (opsional)
        </label>
        <textarea
          id="cover-letter"
          autoFocus
          value={letter}
          maxLength={2000}
          onChange={(e) => setLetter(e.target.value)}
          placeholder="Ceritakan singkat mengapa Anda tertarik dengan posisi ini."
          className="min-h-36 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10"
        />
        <p className="mt-1.5 text-right text-xs text-slate-400">{letter.length} / 2000</p>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-slate-400 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {busy ? "Mengirim…" : "Kirim Lamaran"}
          </button>
        </div>
      </div>
    </div>
  );
}