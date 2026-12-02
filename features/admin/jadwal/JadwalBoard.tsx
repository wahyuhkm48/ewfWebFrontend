"use client";

import "../lowongan/lowongan.css";
import "../pelamar/pelamar.css";
import "./jadwal.css";
import { useEffect, useState } from "react";
import SlidingTabs from "@/components/ui/SlidingTabs";
import { formatDate } from "@/lib/format";
import { dateParts, formatRange } from "@/features/shared/datetime";
import { cancelInterview, completeInterview, fetchBoard } from "./api";
import { InterviewCard, QueueCard } from "./Cards";
import InterviewDialog, { type DialogTarget } from "./InterviewDialog";
import type { BoardResponse } from "./types";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; board: BoardResponse };

type Tab = "queue" | "active" | "history";

export default function JadwalBoard() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<Tab | null>(null);
  const [dialog, setDialog] = useState<DialogTarget | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchBoard()
      .then((board) => !cancelled && setLoad({ status: "ready", board }))
      .catch((e: Error) => !cancelled && setLoad({ status: "error", message: e.message }));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const refresh = () => setAttempt((n) => n + 1);

  async function act(id: number, run: (id: number) => Promise<unknown>) {
    setBusyId(id);
    setActionError("");
    try {
      await run(id);
      setConfirmId(null);
      refresh();
    } catch (e) {
      setActionError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  const board = load.status === "ready" ? load.board : null;
  const current: Tab = tab ?? (board && board.data.queue.length === 0 && board.data.active.length > 0 ? "active" : "queue");

  const stats = board
    ? [
        { label: "Menunggu dijadwalkan", value: board.stats.queue },
        { label: "Jadwal aktif", value: board.stats.active },
        { label: "Hari ini", value: board.stats.today },
        { label: "Selesai", value: board.stats.done },
      ]
    : [];

  return (
    <section className="shell-page">
      <div className="lw-head">
        <div>
          <h1>Jadwal Interview</h1>
          <p>Atur jadwal untuk pelamar yang lolos screening.</p>
        </div>
      </div>

      {load.status === "error" && (
        <div className="lw-error" style={{ margin: "0 0 20px" }}>
          {load.message}{" "}
          <button type="button" className="pl-link" onClick={() => { setLoad({ status: "loading" }); refresh(); }}>
            Coba lagi
          </button>
        </div>
      )}

      {actionError && <div className="lw-error" style={{ margin: "0 0 20px" }}>{actionError}</div>}

      {load.status === "loading" && (
        <>
          <div className="jd-stats">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="jd-stat"><div className="lw-skel" style={{ width: "60%" }} /><div className="lw-skel" style={{ width: 40, height: 28, marginTop: 12 }} /></div>
            ))}
          </div>
          <div className="jd-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="jd-card" style={{ display: "grid", gap: 14 }}>
                <div className="lw-skel" style={{ width: "70%" }} />
                <div className="lw-skel" style={{ width: "50%" }} />
                <div className="lw-skel" style={{ width: "85%" }} />
              </div>
            ))}
          </div>
        </>
      )}

      {board && (
        <>
          <div className="jd-stats">
            {stats.map((s) => (
              <div key={s.label} className="jd-stat">
                <span>{s.label}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>

          <div className="jd-tabs shell-ui">
            <SlidingTabs
              variant="field"
              ariaLabel="Bagian jadwal interview"
              value={current}
              onChange={setTab}
              options={[
                { value: "queue" as Tab, label: `Perlu dijadwalkan (${board.data.queue.length})` },
                { value: "active" as Tab, label: `Terjadwal (${board.data.active.length})` },
                { value: "history" as Tab, label: "Riwayat" },
              ]}
            />
          </div>

          {current === "queue" &&
            (board.data.queue.length === 0 ? (
              <div className="lw-panel"><div className="lw-empty">
                Belum ada pelamar yang menunggu jadwal. Pindahkan pelamar ke status <strong>Screening</strong> di halaman Pelamar,
                maka kartunya muncul di sini.
              </div></div>
            ) : (
              <div className="jd-grid">
                {board.data.queue.map((item, i) => (
                  <QueueCard key={item.id} item={item} index={i} onSchedule={() => setDialog({ kind: "create", applicant: item })} />
                ))}
              </div>
            ))}

          {current === "active" &&
            (board.data.active.length === 0 ? (
              <div className="lw-panel"><div className="lw-empty">Belum ada jadwal interview yang aktif.</div></div>
            ) : (
              <div className="jd-grid">
                {board.data.active.map((item, i) => (
                  <InterviewCard
                    key={item.id}
                    item={item}
                    index={i}
                    busy={busyId === item.id}
                    confirming={confirmId === item.id}
                    onEdit={() => setDialog({ kind: "edit", interview: item })}
                    onComplete={() => act(item.id, completeInterview)}
                    onAskCancel={() => setConfirmId(item.id)}
                    onCancel={() => act(item.id, cancelInterview)}
                    onKeep={() => setConfirmId(null)}
                  />
                ))}
              </div>
            ))}

          {current === "history" &&
            (board.data.history.length === 0 ? (
              <div className="lw-panel"><div className="lw-empty">Belum ada riwayat interview.</div></div>
            ) : (
              <div className="jd-history">
                {board.data.history.map((h) => {
                  const d = dateParts(h.date);
                  return (
                    <div key={h.id} className="jd-row">
                      <div>
                        {formatDate(h.date)}
                        <small>{d.weekday} · {formatRange(h.time, h.end_time)}</small>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <strong>{h.applicant.name}</strong>
                        <small>{h.job?.title ?? "–"}</small>
                      </div>
                      <span className={`jd-state ${h.status}`}>{h.status === "selesai" ? "Selesai" : "Dibatalkan"}</span>
                    </div>
                  );
                })}
              </div>
            ))}
        </>
      )}

      {dialog && board && (
        <InterviewDialog
          target={dialog}
          today={board.today}
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            setTab("active"); // jadwal baru langsung terlihat
            refresh();
          }}
        />
      )}
    </section>
  );
}