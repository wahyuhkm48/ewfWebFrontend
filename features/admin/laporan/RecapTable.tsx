import { formatNumber } from "@/lib/format";
import { RECAP_FIRST_DIR, paginate } from "./report";
import SortHead from "./SortHead";
import TableFooter from "./TableFooter";
import type { RecapKey, RecapRow, Sort } from "./types";

type Props = {
  rows: RecapRow[] | null;
  sort: Sort<RecapKey>;
  page: number;
  filtered: boolean;
  onSort: (key: RecapKey, firstDir: Sort<RecapKey>["dir"]) => void;
  onPage: (page: number) => void;
  onReset: () => void;
};

const COLUMNS: { key: RecapKey; label: string }[] = [
  { key: "total", label: "Total" },
  { key: "baru", label: "Baru" },
  { key: "screening", label: "Screening" },
  { key: "interview", label: "Interview" },
  { key: "diterima", label: "Diterima" },
  { key: "ditolak", label: "Ditolak" },
];

export default function RecapTable({ rows, sort, page, filtered, onSort, onPage, onReset }: Readonly<Props>) {
  const view = paginate(rows ?? [], page);
  const sortBy = (key: RecapKey) => onSort(key, RECAP_FIRST_DIR[key]);

  return (
    <>
      <div className="lw-scroll">
        <table className="lw-table rp-table">
          <thead>
            <tr>
              <SortHead label="Posisi" sortKey="title" sort={sort} onSort={sortBy} />
              {COLUMNS.map((c) => (
                <SortHead key={c.key} label={c.label} sortKey={c.key} sort={sort} onSort={sortBy} align="right" />
              ))}
              <SortHead label="Rasio diterima" sortKey="rate" sort={sort} onSort={sortBy} align="right" />
            </tr>
          </thead>
          <tbody>
            {!rows &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 8 }).map((__, c) => (
                    <td key={c}>
                      <div className="lw-skel" style={{ width: c === 0 ? "70%" : 36, marginLeft: c === 0 ? 0 : "auto" }} />
                    </td>
                  ))}
                </tr>
              ))}

            {view.items.map((r) => (
              <tr key={r.id}>
                <td>
                  <div className="rp-clamp rp-name" title={r.title}>{r.title}</div>
                  {r.type && (
                    <span className={`lw-badge ${r.type} rp-mini`}>{r.type === "kerja" ? "Kerja" : "Magang"}</span>
                  )}
                </td>
                <td className="rp-num"><strong>{formatNumber(r.total, 0)}</strong></td>
                <td className="rp-num">{r.counts.baru}</td>
                <td className="rp-num">{r.counts.screening}</td>
                <td className="rp-num">{r.counts.interview}</td>
                <td className="rp-num">{r.counts.diterima}</td>
                <td className="rp-num">{r.counts.ditolak}</td>
                <td className="rp-num">
                  <span className="rp-rate">
                    <span className="rp-meter sm" aria-hidden="true">
                      <span style={{ width: `${r.rate}%`, background: "rgb(22 163 74)" }} />
                    </span>
                    {formatNumber(r.rate, 1)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows && rows.length === 0 && (
          <div className="rp-empty">
            <strong>Tidak ada data laporan</strong>
            <span>{filtered ? "Tidak ada posisi yang cocok dengan filter saat ini." : "Belum ada pelamar yang tercatat."}</span>
            {filtered && (
              <button type="button" className="rp-btn ghost" onClick={onReset}>
                Reset filter
              </button>
            )}
          </div>
        )}
      </div>

      <TableFooter {...view} noun="posisi" onPage={onPage} />
    </>
  );
}