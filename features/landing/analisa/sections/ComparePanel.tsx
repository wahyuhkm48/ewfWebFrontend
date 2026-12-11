"use client";

import { useEffect, useState } from "react";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { getCompare } from "@/features/shared/market/api";
import type { CompareRow } from "../../../shared/market/types";

type Props = {
  /** true saat tab Perbandingan sedang terlihat; data baru diambil saat pertama kali dibuka */
  active: boolean;
};

const thBase = "py-3.5 text-[11px] font-semibold uppercase tracking-[0.1em]";
const thFirst = `${thBase} px-4 text-left`;
const th = `${thBase} px-2 text-center`;
const tdFirst = "px-4 py-3.5 text-left";
const td = "px-2 py-3.5 text-center tabular-nums";

const TREND = {
  bullish: { label: "Bullish", cls: "bg-bull/10 text-bull" },
  bearish: { label: "Bearish", cls: "bg-bear/10 text-bear" },
  netral: { label: "Netral", cls: "bg-surface text-muted" },
} as const;

const tone = (v: number | null) => ((v ?? 0) > 0 ? "text-bull" : (v ?? 0) < 0 ? "text-bear" : "text-muted");

export default function ComparePanel({ active }: Props) {
  const [rows, setRows] = useState<CompareRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active || rows) return;

    const controller = new AbortController();

    getCompare(controller.signal)
      .then((data) => {
        setRows(data);
        setFailed(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });

    return () => controller.abort();
  }, [active, rows, attempt]);

  const loading = rows === null && !failed;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="type-h3 text-ink">Perbandingan Empat Instrumen</h3>
        <p className="type-micro text-muted">Berdasarkan data penutupan terbaru masing-masing instrumen</p>
      </div>

      {failed ? (
        <div className="mt-4 rounded-2xl border border-softgrey px-4 py-10 text-center text-muted">
          <p>Perbandingan instrumen belum bisa dimuat.</p>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
            className="mt-3 rounded-lg bg-brand/10 px-3 py-1.5 text-[12px] font-semibold text-brand transition hover:bg-brand hover:text-white"
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-softgrey">
          <table className="w-full min-w-[820px] table-fixed text-[13px]">
            <colgroup>
              <col className="w-[18%]" />
              <col className="w-[14%]" />
              <col className="w-[12%]" />
              <col className="w-[12%]" />
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[12%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead className="bg-navy text-white">
              <tr>
                <th className={thFirst}>Instrumen</th>
                <th className={th}>Tanggal</th>
                <th className={th}>Close</th>
                <th className={th}>Harian %</th>
                <th className={th}>20 Hari %</th>
                <th className={th}>MA5</th>
                <th className={th}>MA20</th>
                <th className={th}>Tren</th>
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading
                ? Array.from({ length: 4 }, (_, i) => (
                    <tr key={i} className="border-t border-softgrey">
                      <td className={tdFirst}>
                        <div className="h-4 w-24 animate-pulse rounded bg-surface" />
                      </td>
                      {[0, 1, 2, 3, 4, 5, 6].map((c) => (
                        <td key={c} className={td}>
                          <div className="mx-auto h-4 w-14 animate-pulse rounded bg-surface" />
                        </td>
                      ))}
                    </tr>
                  ))
                : rows!.map((r) => (
                    <tr key={r.slug} className="border-t border-softgrey">
                      <td className={`${tdFirst} font-semibold text-ink`}>{r.short}</td>
                      <td className={`${td} text-muted`}>{formatDate(r.date)}</td>
                      <td className={`${td} font-semibold text-ink`}>{formatNumber(r.close)}</td>
                      <td className={`${td} font-semibold ${tone(r.change_percent)}`}>
                        {formatPercent(r.change_percent)}
                      </td>
                      <td className={`${td} font-semibold ${tone(r.change_20d_percent)}`}>
                        {formatPercent(r.change_20d_percent)}
                      </td>
                      <td className={`${td} text-muted`}>{r.ma5 === null ? "-" : formatNumber(r.ma5)}</td>
                      <td className={`${td} text-muted`}>{r.ma20 === null ? "-" : formatNumber(r.ma20)}</td>
                      <td className={td}>
                        <span
                          className={`inline-block rounded-lg px-2.5 py-1 text-[11px] font-semibold ${TREND[r.trend].cls}`}
                        >
                          {TREND[r.trend].label}
                        </span>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 type-micro text-muted">
        Tren dihitung dari MA5 terhadap MA20: MA5 di atas MA20 berarti momentum naik, di bawahnya berarti melemah.
      </p>
    </div>
  );
}