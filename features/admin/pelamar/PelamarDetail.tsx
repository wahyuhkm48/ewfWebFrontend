"use client";

import "../lowongan/lowongan.css";
import "./pelamar.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, Save } from "lucide-react";
import Select from "@/components/ui/Select";
import { formatDate } from "@/lib/format";
import { ADMIN_BASE } from "@/lib/routes";
import { DOCUMENT_OPTIONS } from "../lowongan/types";
import { BackendError } from "@/lib/backend";
import { fetchApplicant, getDocumentUrl, setApplicantStatus } from "./api";
import { STATUS_HINT, statusChoices, type Applicant, type ApplicantStatus } from "./types";

const DOC_LABEL = Object.fromEntries(DOCUMENT_OPTIONS.map((o) => [o.value, o.label]));

const EDUCATION_LABEL: Record<string, string> = {
  sma: "SMA / SMK",
  d3: "D3",
  s1: "S1",
  s2: "S2",
  s3: "S3",
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

type State = { id: string; applicant?: Applicant; error?: string };

export default function PelamarDetail({ id }: Readonly<{ id: string }>) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchApplicant(id)
      .then((applicant) => !cancelled && setState({ id, applicant }))
      .catch((e: Error) => {
        if (cancelled) return;
        const notFound = e instanceof BackendError && e.status === 404;
        setState({ id, error: notFound ? "Pelamar tidak ditemukan atau sudah dihapus." : e.message });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!state || state.id !== id) {
    return (
      <section className="shell-page">
        <div className="lw-section">
          <div className="lw-skel" style={{ width: "40%", height: 22 }} />
        </div>
      </section>
    );
  }

  if (!state.applicant) {
    return (
      <section className="shell-page">
        <div className="lw-error" style={{ margin: 0 }}>{state.error ?? "Pelamar tidak ditemukan."}</div>
        <Link href={`${ADMIN_BASE}/pelamar`} className="lw-btn ghost" style={{ marginTop: 16, display: "inline-flex" }}>
          <ArrowLeft size={18} /> Kembali ke daftar pelamar
        </Link>
      </section>
    );
  }

  return <Detail initial={state.applicant} />;
}

function Detail({ initial }: Readonly<{ initial: Applicant }>) {
  const [a, setA] = useState(initial);
  const [status, setStatus] = useState<ApplicantStatus>(initial.status);
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [opening, setOpening] = useState<number | null>(null);

  const dirty = status !== a.status || notes !== (a.notes ?? "");
  const profile = a.profile;

  async function save() {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const next = await setApplicantStatus(a.id, status, notes.trim());
      setA((prev) => ({ ...prev, status: next.status, notes: next.notes }));
      setNotes(next.notes ?? "");
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function openDocument(documentId: number) {
    setOpening(documentId);
    setError("");

    // Jendela dibuka lebih dulu agar tidak diblokir pop-up, lalu diarahkan setelah tautan siap
    const win = window.open("", "_blank");
    if (win) win.opener = null;

    try {
      const url = await getDocumentUrl(a.id, documentId);
      if (win) win.location.href = url;
      else window.location.assign(url);
    } catch (e) {
      win?.close();
      setError((e as Error).message);
    } finally {
      setOpening(null);
    }
  }

  return (
    <section className="shell-page">
      <div className="lw-head">
        <div>
          <h1>{a.name}</h1>
          <p>
            Melamar <strong>{a.job?.title ?? "–"}</strong> · {formatDate(a.applied_at)}
          </p>
        </div>
        <Link href={`${ADMIN_BASE}/pelamar`} className="lw-btn ghost">
          <ArrowLeft size={18} /> Kembali
        </Link>
      </div>

      <div className="pl-detail">
        <div className="pl-col">
          <div className="lw-section" style={{ "--i": 0 } as React.CSSProperties}>
            <h2>Data Pelamar</h2>
            <dl className="pl-dl">
              <dt>Nama</dt>
              <dd>{a.name}</dd>
              <dt>Email</dt>
              <dd>{a.email}</dd>
              <dt>Telepon</dt>
              <dd>{a.phone || profile?.phone || "–"}</dd>
              <dt>Posisi</dt>
              <dd>
                {a.job?.title ?? "–"}
                {a.job && (
                  <span className={`lw-badge ${a.job.type}`} style={{ marginLeft: 8 }}>
                    {a.job.type === "kerja" ? "Kerja" : "Magang"}
                  </span>
                )}
              </dd>
              <dt>Sumber</dt>
              <dd>
                <span className={`pl-source ${a.source}`} style={{ marginLeft: 0 }}>
                  {a.source === "user" ? "Pendaftar" : "Manual"}
                </span>
              </dd>
            </dl>
          </div>

          {a.source === "manual" ? (
            <div className="lw-section" style={{ "--i": 1 } as React.CSSProperties}>
              <h2>Profil</h2>
              <p className="pl-muted">
                Pelamar ini ditambahkan manual oleh admin, jadi tidak memiliki profil, dokumen, maupun surat lamaran.
              </p>
              <Link href={`${ADMIN_BASE}/pelamar/${a.id}/edit`} className="lw-btn sm ghost">
                Edit data pelamar
              </Link>
            </div>
          ) : (
            <>
              <div className="lw-section" style={{ "--i": 1 } as React.CSSProperties}>
                <h2>Profil</h2>
                {profile ? (
                  <dl className="pl-dl">
                    <dt>Tanggal lahir</dt>
                    <dd>{profile.birth_date ? formatDate(profile.birth_date) : "–"}</dd>
                    <dt>Kota</dt>
                    <dd>{profile.city || "–"}</dd>
                    <dt>Alamat</dt>
                    <dd>{profile.address || "–"}</dd>
                    <dt>Pendidikan</dt>
                    <dd>
                      {[
                        profile.education_level ? (EDUCATION_LABEL[profile.education_level] ?? profile.education_level) : null,
                        profile.institution,
                        profile.major,
                        profile.graduation_year,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "–"}
                    </dd>
                    <dt>LinkedIn</dt>
                    <dd>
                      {profile.linkedin_url ? (
                        <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="pl-link">
                          {profile.linkedin_url} <ExternalLink size={13} />
                        </a>
                      ) : (
                        "–"
                      )}
                    </dd>
                    <dt>Tentang</dt>
                    <dd className="pl-text">{profile.about || "–"}</dd>
                  </dl>
                ) : (
                  <p className="pl-muted">Pendaftar ini belum melengkapi profilnya.</p>
                )}
              </div>

              {profile && profile.experiences.length > 0 && (
                <div className="lw-section" style={{ "--i": 2 } as React.CSSProperties}>
                  <h2>Pengalaman</h2>
                  <ul className="pl-exp">
                    {profile.experiences.map((x, i) => (
                      <li key={i}>
                        <strong>{x.position}</strong> · {x.company}
                        <div className="pl-muted">
                          {x.start} – {x.end || "sekarang"}
                        </div>
                        {x.description && <p className="pl-text">{x.description}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="lw-section" style={{ "--i": 3 } as React.CSSProperties}>
                <h2>Surat Lamaran</h2>
                {a.cover_letter ? (
                  <p className="pl-text">{a.cover_letter}</p>
                ) : (
                  <p className="pl-muted">Pelamar tidak menyertakan surat lamaran.</p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="pl-col">
          <div className="lw-section" style={{ "--i": 0 } as React.CSSProperties}>
            <h2>Proses Seleksi</h2>
            <div className="lw-field">
              <label>Status</label>
              <div className="lw-ui pl-status pl-status-wide" data-s={status}>
                <Select ariaLabel="Status pelamar" value={status} options={statusChoices(a.status)} onChange={setStatus} />
              </div>
              <p className="pl-muted" style={{ margin: "8px 0 0" }}>{STATUS_HINT[a.status]}</p>

              {(a.status === "screening" || a.status === "interview") && (
                <Link href={`${ADMIN_BASE}/jadwal-interview`} className="pl-link" style={{ marginTop: 10 }}>
                  {a.status === "screening" ? "Atur jadwal interview" : "Lihat jadwal interview"}
                </Link>
              )}

              {a.source === "user" && (status === "diterima" || status === "ditolak") && (
                <p className="pl-muted" style={{ margin: "8px 0 0" }}>
                  Keputusan ini akan terlihat oleh pelamar di halaman Lamaran Saya.
                </p>
              )}
            </div>
            <div className="lw-field" style={{ marginTop: 16 }}>
              <label htmlFor="notes">Catatan internal</label>
              <textarea
                id="notes"
                className="lw-textarea"
                value={notes}
                maxLength={2000}
                placeholder="Catatan untuk tim, tidak terlihat oleh pelamar"
                onChange={(e) => {
                  setNotes(e.target.value);
                  setSaved(false);
                }}
              />
            </div>
            {error && <div className="lw-error" style={{ margin: "16px 0 0" }}>{error}</div>}
            <div className="pl-save">
              {saved && !dirty && <span className="pl-muted">Tersimpan.</span>}
              <button type="button" className="lw-btn" onClick={save} disabled={saving || !dirty}>
                <Save size={18} /> {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </div>

          <div className="lw-section" style={{ "--i": 1 } as React.CSSProperties}>
            <h2>Dokumen</h2>
            {a.documents && a.documents.length > 0 ? (
              <ul className="pl-docs">
                {a.documents.map((d) => (
                  <li key={d.id}>
                    <span className="pl-doc-ico" aria-hidden="true">
                      <FileText size={18} />
                    </span>
                    <div className="pl-doc-info">
                      <strong>{DOC_LABEL[d.type] ?? d.type}</strong>
                      <span>
                        {d.name} · {formatBytes(d.size)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="lw-btn sm ghost"
                      onClick={() => openDocument(d.id)}
                      disabled={opening === d.id}
                    >
                      {opening === d.id ? "Membuka…" : "Buka"}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pl-muted">Tidak ada dokumen yang dikirim.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}