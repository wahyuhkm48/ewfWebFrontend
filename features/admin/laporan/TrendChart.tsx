"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { GRANULARITY_LABEL } from "./report";
import type { Granularity, TrendBucket } from "./types";

const HEIGHT = 250;
const PAD = { top: 14, right: 8, bottom: 28, left: 34 };
const MIN_LABEL_GAP = 56;
/** Tinggi batang kerangka saat memuat (persen). */
const SKELETON_BARS = [30, 55, 40, 70, 50, 85, 45, 65, 35, 75, 60, 90, 50, 70];

/** Skala sumbu Y berupa bilangan bulat dengan paling banyak 5 garis bantu. */
function yScale(max: number) {
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const peak = Math.max(max, 1);
  const step = steps.find((s) => Math.ceil(peak / s) <= 5) ?? Math.ceil(peak / 5);
  const top = Math.ceil(peak / step) * step;

  return { top, ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step) };
}

type Props = {
  buckets: TrendBucket[];
  granularity: Granularity;
  loading: boolean;
};

export default function TrendChart({ buckets, granularity, loading }: Readonly<Props>) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const total = buckets.reduce((sum, b) => sum + b.count, 0);
  const unit = GRANULARITY_LABEL[granularity];
  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const { top, ticks } = yScale(Math.max(0, ...buckets.map((b) => b.count)));
  const band = buckets.length ? innerW / buckets.length : 0;
  const barW = Math.max(2, Math.min(band * 0.62, 30));
  const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_GAP / Math.max(band, 1)));
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;

  const active = hover !== null ? buckets[hover] : null;
  const tipLeft = active ? Math.min(Math.max(PAD.left + (hover! + 0.5) * band, 70), width - 70) : 0;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - PAD.left;
    const i = Math.floor(x / band);

    setHover(x >= 0 && i >= 0 && i < buckets.length ? i : null);
  }

  return (
    <div className="rp-panel rp-chart-panel">
      <div className="rp-panel-head">
        <div>
          <h2>Tren pelamar masuk</h2>
          <p>Jumlah lamaran per {unit} berdasarkan tanggal melamar</p>
        </div>
        {!loading && total > 0 && <span className="rp-figure">{formatNumber(total, 0)} pelamar</span>}
      </div>

      <div className="rp-chart" ref={box} style={{ height: HEIGHT }}>
        {loading ? (
          <div className="rp-chart-skel" aria-busy="true">
            {SKELETON_BARS.map((h, i) => (
              <span key={i} className="lw-skel" style={{ height: `${h}%` }} />
            ))}
          </div>
        ) : buckets.length === 0 || total === 0 ? (
          <div className="rp-chart-empty">Belum ada pelamar pada periode ini.</div>
        ) : (
          width > 0 && (
            <>
              <svg
                width={width}
                height={HEIGHT}
                role="img"
                aria-label={`Grafik batang jumlah pelamar per ${unit}, total ${total} pelamar`}
                onPointerMove={onMove}
                onPointerLeave={() => setHover(null)}
              >
                {ticks.map((t) => (
                  <g key={t}>
                    <line className="rp-grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
                    <text className="rp-axis" x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
                      {t}
                    </text>
                  </g>
                ))}

                {buckets.map((b, i) => {
                  const cx = PAD.left + (i + 0.5) * band;
                  const h = (b.count / top) * innerH;

                  return (
                    <g key={b.key}>
                      <rect
                        className="rp-bar"
                        data-hover={hover === i}
                        x={cx - barW / 2}
                        y={PAD.top + innerH - h}
                        width={barW}
                        height={h}
                        rx={Math.min(3, barW / 2)}
                      >
                        <title>{`${b.title}: ${b.count} pelamar`}</title>
                      </rect>
                      {i % labelEvery === 0 && (
                        <text className="rp-axis" x={cx} y={HEIGHT - 8} textAnchor="middle">
                          {b.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {active && (
                <div className="rp-tip" style={{ left: tipLeft, top: y(active.count) - 8 }} role="status">
                  <strong>{formatNumber(active.count, 0)} pelamar</strong>
                  <span>{active.title}</span>
                </div>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
}