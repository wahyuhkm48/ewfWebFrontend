"use client";

import { useRef, useState } from "react";
import { FileText } from "lucide-react";
import { DOCUMENT_OPTIONS, type DocumentType } from "@/features/shared/documents";
import { deleteDocument, getMyDocumentUrl, uploadDocument } from "./api";
import { ACCEPTED_TYPES, MAX_FILE_MB, formatBytes } from "./helpers";
import type { UserDocument } from "./types";

type Props = { docs: UserDocument[]; onChanged: () => Promise<void> };

const BTN =
  "rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand disabled:opacity-50";

export default function DocumentsCard({ docs, onChanged }: Readonly<Props>) {
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<DocumentType>("cv");
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<number | null>(null);
  const [error, setError] = useState("");

  function pick(type: DocumentType) {
    pending.current = type;
    setError("");
    input.current?.click();
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // supaya file yang sama bisa dipilih lagi
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Format file harus PDF, JPG, atau PNG.");
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_FILE_MB} MB.`);
      return;
    }

    const type = pending.current;
    setBusy(type);
    try {
      await uploadDocument(type, file);
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function open(id: number) {
    setError("");

    // Jendela dibuka lebih dulu agar tidak diblokir pop-up, lalu diarahkan setelah tautan siap
    const win = window.open("", "_blank");
    if (win) win.opener = null;

    try {
      const url = await getMyDocumentUrl(id);
      if (win) win.location.href = url;
      else window.location.assign(url);
    } catch (err) {
      win?.close();
      setError((err as Error).message);
    }
  }

  async function remove(id: number) {
    setBusy(`del-${id}`);
    setError("");
    try {
      await deleteDocument(id);
      setConfirming(null);
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="font-display text-base font-bold text-ink">Dokumen</h2>
      <p className="mt-1 text-sm text-slate-500">
        PDF, JPG, atau PNG, maksimal {MAX_FILE_MB} MB. Dokumen ini dikirim bersama lamaran Anda.
      </p>

      <input
        ref={input}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        className="sr-only"
        tabIndex={-1}
        aria-label="Pilih file dokumen"
        onChange={onFile}
      />

      <ul className="mt-5 space-y-3">
        {DOCUMENT_OPTIONS.map(({ value, label }) => {
          const doc = docs.find((d) => d.type === value);
          const uploading = busy === value;

          return (
            <li key={value} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand" aria-hidden="true">
                <FileText size={18} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">
                  {label}
                  {value === "cv" && (
                    <span className="ml-2 rounded bg-brand/10 px-1.5 py-0.5 text-[11px] font-semibold text-brand">
                      Wajib
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {uploading ? "Mengunggah…" : doc ? `${doc.name} · ${formatBytes(doc.size)}` : "Belum diunggah"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {doc && confirming === doc.id ? (
                  <>
                    <span className="text-xs text-slate-500">Hapus dokumen ini?</span>
                    <button type="button" className={BTN} onClick={() => setConfirming(null)} disabled={busy !== null}>
                      Batal
                    </button>
                    <button
                      type="button"
                      className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                      onClick={() => remove(doc.id)}
                      disabled={busy !== null}
                    >
                      {busy === `del-${doc.id}` ? "Menghapus…" : "Ya, hapus"}
                    </button>
                  </>
                ) : doc ? (
                  <>
                    <button type="button" className={BTN} onClick={() => open(doc.id)}>
                      Buka
                    </button>
                    <button type="button" className={BTN} onClick={() => pick(value)} disabled={busy !== null}>
                      Ganti
                    </button>
                    <button type="button" className={BTN} onClick={() => setConfirming(doc.id)} disabled={busy !== null}>
                      Hapus
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-50"
                    onClick={() => pick(value)}
                    disabled={busy !== null}
                  >
                    Unggah
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}