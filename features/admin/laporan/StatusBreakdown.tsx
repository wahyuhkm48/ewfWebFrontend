import { formatNumber } from "@/lib/format";
import { STATUS_OPTIONS } from "../pelamar/types";
import { percent } from "./report";
import type { Summary } from "./types";

export default function StatusBreakdown({ summary, loading }: Readonly<{ summary: Summary | null; loading: boolean }>) {
  const total = summary?.total ?? 0;

  return (
    <div className="rp-panel rp-chart-panel">
      <div className="rp-panel-head">
        <div>
          <h2>Status seleksi</h2>
          <p>Sebaran pelamar menurut tahapan</p>
        </div>
      </div>

      <ul className="rp-breakdown" aria-busy={loading || !summary}>
        {(!summary || loading) &&
          [0, 1, 2, 3, 4].map((i) => (
            <li key={i}>
              <div className="lw-skel" style={{ width: "60%" }} />
              <div className="lw-skel" style={{ height: 8, marginTop: 10 }} />
            </li>
          ))}

        {summary &&
          !loading &&
          STATUS_OPTIONS.map((s) => {
            const count = summary.counts[s.value];
            const share = percent(count, total);

            return (
              <li key={s.value} data-s={s.value}>
                <div className="rp-bd-row">
                  <span className="rp-bd-label">
                    <i className="rp-dot" aria-hidden="true" />
                    {s.label}
                  </span>
                  <span className="rp-bd-value">
                    <strong>{formatNumber(count, 0)}</strong>
                    <small>{formatNumber(share, 1)}%</small>
                  </span>
                </div>
                <div
                  className="rp-meter"
                  role="meter"
                  aria-label={`${s.label}: ${count} pelamar`}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={count}
                >
                  <span style={{ width: `${share}%` }} />
                </div>
              </li>
            );
          })}
      </ul>
    </div>
  );
}