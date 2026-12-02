"use client";

import Link from "next/link";
import { CalendarPlus, Clock, MapPin, UserRound, Video } from "lucide-react";
import { dateParts, formatRange } from "@/features/shared/datetime";
import { formatDate } from "@/lib/format";
import { ADMIN_BASE } from "@/lib/routes";
import type { Interview, QueueItem } from "./types";

const initials = (name: string) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

const typeLabel = (type: "kerja" | "magang") => (type === "kerja" ? "Kerja" : "Magang");

export function QueueCard({ item, index, onSchedule }: Readonly<{ item: QueueItem; index: number; onSchedule: () => void }>) {
  return (
    <article className="jd-card" style={{ "--i": index } as React.CSSProperties}>
      <div className="jd-who">
        <span className="pl-avatar" aria-hidden="true">{initials(item.name)}</span>
        <div>
          <h3>
            <span>{item.name}</span>
            <span className={`pl-source ${item.source}`}>{item.source === "user" ? "Pendaftar" : "Manual"}</span>
          </h3>
          <p title={item.email}>{item.email}{item.phone ? ` · ${item.phone}` : ""}</p>
        </div>
      </div>

      <dl className="jd-meta">
        <div>
          <dt>Posisi</dt>
          <dd>
            {item.job?.title ?? "–"}
            {item.job && (
              <span className={`lw-badge ${item.job.type}`} style={{ marginLeft: 8 }}>{typeLabel(item.job.type)}</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Melamar</dt>
          <dd>{formatDate(item.applied_at)}</dd>
        </div>
        {item.source === "user" && (
          <div>
            <dt>Dokumen</dt>
            <dd>{item.documents_count ?? 0} berkas</dd>
          </div>
        )}
      </dl>

      <div className="jd-actions">
        <Link href={`${ADMIN_BASE}/pelamar/${item.id}`} className="lw-btn sm ghost">Lihat profil</Link>
        <button type="button" className="lw-btn sm" onClick={onSchedule}>
          <CalendarPlus size={16} /> Atur jadwal
        </button>
      </div>
    </article>
  );
}

type InterviewCardProps = {
  item: Interview;
  index: number;
  busy: boolean;
  confirming: boolean;
  onEdit: () => void;
  onComplete: () => void;
  onAskCancel: () => void;
  onCancel: () => void;
  onKeep: () => void;
};

export function InterviewCard({ item, index, busy, confirming, onEdit, onComplete, onAskCancel, onCancel, onKeep }: Readonly<InterviewCardProps>) {
  const d = dateParts(item.date);

  return (
    <article className="jd-card jd-iv" data-past={item.is_past} style={{ "--i": index } as React.CSSProperties}>
      <div className="jd-date" aria-label={`${d.weekday}, ${d.day} ${d.month} ${d.year}`}>
        <span>{d.weekday.slice(0, 3)}</span>
        <strong>{d.day}</strong>
        <em>{d.month}</em>
      </div>

      <div style={{ minWidth: 0 }}>
        <div className="jd-top">
          <h3>{item.applicant.name}</h3>
          <span className={`jd-mode ${item.mode}`}>{item.mode === "online" ? "Online" : "Tatap muka"}</span>
          {item.is_past && <span className="jd-late">Sudah lewat</span>}
        </div>
        <p className="jd-sub">{item.job?.title ?? "–"}</p>

        <ul className="jd-facts">
          <li>
            <Clock size={16} aria-hidden="true" />
            <span>{formatRange(item.time, item.end_time)}</span>
          </li>
          <li>
            {item.mode === "online" ? <Video size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />}
            {item.mode === "online" ? (
              <a href={item.location} target="_blank" rel="noopener noreferrer" className="jd-link" title={item.location}>
                {item.location}
              </a>
            ) : (
              <span>{item.location}</span>
            )}
          </li>
          {item.interviewer && (
            <li>
              <UserRound size={16} aria-hidden="true" />
              <span>{item.interviewer}</span>
            </li>
          )}
        </ul>

        {item.notes && <p className="jd-notes">Catatan untuk pelamar: {item.notes}</p>}
      </div>

      <div className="jd-actions">
        {confirming ? (
          <>
            <span className="jd-confirm">Batalkan jadwal ini?</span>
            <button type="button" className="lw-btn sm ghost" onClick={onKeep} disabled={busy}>Tidak</button>
            <button type="button" className="lw-btn sm danger" onClick={onCancel} disabled={busy}>
              {busy ? "Membatalkan…" : "Ya, batalkan"}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="lw-btn sm ghost" onClick={onEdit} disabled={busy}>Ubah jadwal</button>
            <button type="button" className={item.is_past ? "lw-btn sm" : "lw-btn sm ghost"} onClick={onComplete} disabled={busy}>
              {busy ? "Menyimpan…" : "Tandai selesai"}
            </button>
            <button type="button" className="lw-btn sm ghost" onClick={onAskCancel} disabled={busy}>Batalkan</button>
          </>
        )}
      </div>
    </article>
  );
}