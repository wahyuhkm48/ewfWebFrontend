"use client";

import { useEffect, useState } from "react";
import DatePicker from "@/components/ui/DatePicker";
import Select from "@/components/ui/Select";
import SlidingTabs from "@/components/ui/SlidingTabs";
import { BackendError } from "@/lib/backend";
import { createInterview, updateInterview } from "./api";
import type { Interview, InterviewInput, InterviewMode, QueueItem } from "./types";

export type DialogTarget =
  | { kind: "create"; applicant: QueueItem }
  | { kind: "edit"; interview: Interview };

type Form = {
  date: string;
  time: string;
  duration: string;
  mode: InterviewMode;
  location: string;
  interviewer: string;
  notes: string;
};

const DURATIONS = [30, 45, 60, 90, 120].map((m) => ({ value: String(m), label: `${m} menit` }));

const MODES: { value: InterviewMode; label: string }[] = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Tatap muka" },
];

type Props = {
  target: DialogTarget;
  today: string;
  onClose: () => void;
  onSaved: () => void;
};

export default function InterviewDialog({ target, today, onClose, onSaved }: Readonly<Props>) {
  const editing = target.kind === "edit";
  const name = editing ? target.interview.applicant.name : target.applicant.name;
  const position = editing ? target.interview.job?.title : target.applicant.job?.title;

  const [form, setForm] = useState<Form>(() =>
    target.kind === "edit"
      ? {
          date: target.interview.date,
          time: target.interview.time,
          duration: String(target.interview.duration_minutes),
          mode: target.interview.mode,
          location: target.interview.location,
          interviewer: target.interview.interviewer ?? "",
          notes: target.interview.notes ?? "",
        }
      : { date: "", time: "09:00", duration: "60", mode: "online", location: "", interviewer: "", notes: "" },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  // Esc menutup dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError("");

    const input: InterviewInput = {
      date: form.date,
      time: form.time,
      duration_minutes: Number(form.duration),
      mode: form.mode,
      location: form.location.trim(),
      interviewer: form.interviewer.trim(),
      notes: form.notes.trim(),
    };

    try {
      if (target.kind === "create") await createInterview({ ...input, applicant_id: target.applicant.id });
      else await updateInterview(target.interview.id, input);

      onSaved();
    } catch (err) {
      if (err instanceof BackendError) setErrors(err.fields);
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const online = form.mode === "online";

  return (
    <div className="jd-overlay" onClick={() => !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="jd-title"
        className="jd-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="jd-title">{editing ? "Ubah jadwal interview" : "Atur jadwal interview"}</h2>
        <p>
          {name}
          {position ? ` · ${position}` : ""}
        </p>

        <form className="jd-form" onSubmit={submit} noValidate>
          <div className="jd-two">
            <div className="lw-field">
              <label>Tanggal</label>
              <div className="lw-ui">
                <DatePicker
                  ariaLabel="Tanggal interview"
                  placeholder="Pilih tanggal"
                  value={form.date}
                  min={today}
                  onChange={(v) => set("date", v)}
                />
              </div>
              {errors.date && <small className="jd-err">{errors.date}</small>}
            </div>

            <div className="lw-field">
              <label htmlFor="jd-time">Jam (WIB)</label>
              <input
                id="jd-time"
                type="time"
                step={300}
                className="lw-input"
                value={form.time}
                onChange={(e) => set("time", e.target.value)}
              />
              {errors.time && <small className="jd-err">{errors.time}</small>}
            </div>
          </div>

          <div className="jd-two">
            <div className="lw-field">
              <label>Durasi</label>
              <div className="lw-ui">
                <Select ariaLabel="Durasi interview" value={form.duration} options={DURATIONS} onChange={(v) => set("duration", v)} />
              </div>
            </div>

            <div className="lw-field">
              <label>Jenis</label>
              <div className="shell-ui">
                <SlidingTabs
                  variant="field"
                  fill
                  ariaLabel="Jenis interview"
                  value={form.mode}
                  options={MODES}
                  onChange={(v) => set("mode", v)}
                />
              </div>
            </div>
          </div>

          <div className="lw-field">
            <label htmlFor="jd-location">{online ? "Tautan meeting" : "Alamat lokasi"}</label>
            <input
              id="jd-location"
              className="lw-input"
              value={form.location}
              maxLength={500}
              placeholder={online ? "https://meet.google.com/abc-defg-hij" : "Kantor Equityworld Futures, Surabaya"}
              onChange={(e) => set("location", e.target.value)}
            />
            {errors.location && <small className="jd-err">{errors.location}</small>}
          </div>

          <div className="lw-field">
            <label htmlFor="jd-interviewer">Pewawancara (opsional)</label>
            <input
              id="jd-interviewer"
              className="lw-input"
              value={form.interviewer}
              maxLength={120}
              placeholder="mis. Bu Rina (HR)"
              onChange={(e) => set("interviewer", e.target.value)}
            />
          </div>

          <div className="lw-field">
            <label htmlFor="jd-notes">Catatan untuk pelamar (opsional)</label>
            <textarea
              id="jd-notes"
              className="lw-textarea"
              style={{ minHeight: 88 }}
              value={form.notes}
              maxLength={1000}
              placeholder="mis. Mohon hadir 10 menit lebih awal dan bawa KTP."
              onChange={(e) => set("notes", e.target.value)}
            />
            <small>Catatan ini terlihat oleh pelamar di halaman Jadwal mereka.</small>
          </div>

          {error && <div className="lw-error" style={{ margin: 0 }}>{error}</div>}

          <div className="lw-foot">
            <button type="button" className="lw-btn ghost" onClick={onClose} disabled={busy}>Batal</button>
            <button type="submit" className="lw-btn" disabled={busy}>
              {busy ? "Menyimpan…" : editing ? "Simpan perubahan" : "Simpan jadwal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}