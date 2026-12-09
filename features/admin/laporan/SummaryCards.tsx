"use client";

import { formatNumber } from "@/lib/format";
import { useCountUp } from "../lowongan/useCountUp";
import { percent } from "./report";
import type { Summary } from "./types";

type StatProps = { label: string; value: number; sub: string; tone?: string };

function Stat({ label, value, sub, tone }: Readonly<StatProps>) {
  const shown = useCountUp(value);

  return (
    <div className="rp-stat" data-s={tone}>
      <div className="rp-stat-label">
        {tone && <i className="rp-dot" aria-hidden="true" />}
        {label}
      </div>
      <div className="rp-stat-num">{formatNumber(shown, 0)}</div>
      <div className="rp-stat-sub">{sub}</div>
    </div>
  );
}

const pct = (part: number, whole: number) => `${formatNumber(percent(part, whole), 1)}% dari total`;

export default function SummaryCards({ summary, loading }: Readonly<{ summary: Summary | null; loading: boolean }>) {
  if (!summary || loading) {
    return (
      <div className="rp-stats" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rp-stat">
            <div className="lw-skel" style={{ width: "50%" }} />
            <div className="lw-skel" style={{ width: 64, height: 28, marginTop: 14 }} />
            <div className="lw-skel" style={{ width: "75%", marginTop: 12 }} />
          </div>
        ))}
      </div>
    );
  }

  const { counts } = summary;

  return (
    <div className="rp-stats">
      <Stat
        label="Total pelamar"
        value={summary.total}
        sub={`${formatNumber(summary.fromUser, 0)} pendaftar · ${formatNumber(summary.manual, 0)} manual`}
      />
      <Stat
        label="Dalam proses"
        value={summary.inProcess}
        tone="screening"
        sub={`${counts.baru} baru · ${counts.screening} screening · ${counts.interview} interview`}
      />
      <Stat label="Diterima" value={summary.accepted} tone="diterima" sub={pct(summary.accepted, summary.total)} />
      <Stat label="Ditolak" value={summary.rejected} tone="ditolak" sub={pct(summary.rejected, summary.total)} />
    </div>
  );
}