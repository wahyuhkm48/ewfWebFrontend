"use client";

import { useEffect, useRef } from "react";
import { formatTime, type AuditLog } from "./api";

const show = (v: unknown) =>
  v === null || v === undefined || v === "" ? "-" : typeof v === "object" ? JSON.stringify(v) : String(v);

export default function AuditDetail({ log, onClose }: Readonly<{ log: AuditLog; onClose: () => void }>) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const keys = Object.keys({ ...log.before, ...log.after }).filter(
    (k) => !/password|token|secret/i.test(k),
  );
  const info: [string, string][] = [
    ["Event ID", String(log.id)],
    ["Waktu", `${formatTime(log.created_at)} WIB`],
    ["Pengguna", show(log.actor_name)],
    ["Email", show(log.actor_email)],
    ["Role", show(log.role)],
    ["Aktivitas", log.action],
    ["Modul", log.module],
    ["Deskripsi", log.description],
    ["Status", log.status === "success" ? "Berhasil" : "Gagal"],
    ["Alamat IP", show(log.ip_address)],
    ["User agent", show(log.user_agent)],
  ];

  return (
    <dialog ref={ref} onClose={onClose} className="au-drawer">
      <div className="au-drawer-head">
        <h2>Detail aktivitas</h2>
        <button type="button" className="lw-btn sm ghost" onClick={() => ref.current?.close()}>Tutup</button>
      </div>
      <dl className="au-info">
        {info.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {keys.length > 0 && <h3>Perubahan data</h3>}
      {keys.map((k) => (
        <div key={k} className="au-diff">
          <strong>{k}</strong>
          {log.before && <p className="au-before">Sebelum: {show(log.before[k])}</p>}
          {log.after && <p className="au-after">Sesudah: {show(log.after[k])}</p>}
        </div>
      ))}
    </dialog>
  );
}