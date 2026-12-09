import Link from "next/link";
import { formatDate } from "@/lib/format";
import { ADMIN_BASE } from "@/lib/routes";
import { STATUS_OPTIONS, type Applicant } from "../pelamar/types";
import { DETAIL_FIRST_DIR, paginate } from "./report";
import SortHead from "./SortHead";
import TableFooter from "./TableFooter";
import type { DetailKey, Sort } from "./types";

const STATUS_LABEL = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));
const SKELETON_WIDTHS = ["70%", "60%", "56px", "72px", "92px", "96px"];

type Props = {
  rows: Applicant[] | null;
  sort: Sort<DetailKey>;
  page: number;
  filtered: boolean;
  onSort: (key: DetailKey, firstDir: Sort<DetailKey>["dir"]) => void;
  onPage: (page: number) => void;
  onReset: () => void;
};

export default function ApplicantTable({ rows, sort, page, filtered, onSort, onPage, onReset }: Readonly<Props>) {
  const view = paginate(rows ?? [], page);
  const sortBy = (key: DetailKey) => onSort(key, DETAIL_FIRST_DIR[key]);

  return (
    <>
      <div className="lw-scroll">
        <table className="lw-table rp-table">
          <thead>
            <tr>
              <SortHead label="Pelamar" sortKey="name" sort={sort} onSort={sortBy} />
              <SortHead label="Posisi dilamar" sortKey="job" sort={sort} onSort={sortBy} />
              <SortHead label="Tipe" sortKey="type" sort={sort} onSort={sortBy} align="center" />
              <SortHead label="Sumber" sortKey="source" sort={sort} onSort={sortBy} align="center" />
              <SortHead label="Tanggal melamar" sortKey="date" sort={sort} onSort={sortBy} align="center" />
              <SortHead label="Status" sortKey="status" sort={sort} onSort={sortBy} align="center" />
            </tr>
          </thead>
          <tbody>
            {!rows &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {SKELETON_WIDTHS.map((w, c) => (
                    <td key={c}>
                      <div className="lw-skel" style={{ width: w, margin: c >= 2 ? "0 auto" : undefined }} />
                    </td>
                  ))}
                </tr>
              ))}

            {view.items.map((a) => (
              <tr key={a.id}>
                <td>
                  <Link href={`${ADMIN_BASE}/pelamar/${a.id}`} className="rp-name" title={a.name}>
                    {a.name}
                  </Link>
                  <div className="rp-sub" title={a.email}>{a.email}</div>
                </td>
                <td>
                  <div className="rp-clamp" title={a.job?.title}>{a.job?.title ?? "–"}</div>
                </td>
                <td className="rp-center">
                  {a.job && <span className={`lw-badge ${a.job.type}`}>{a.job.type === "kerja" ? "Kerja" : "Magang"}</span>}
                </td>
                <td className="rp-center">
                  <span className={`pl-source ${a.source}`} style={{ marginLeft: 0 }}>
                    {a.source === "user" ? "Pendaftar" : "Manual"}
                  </span>
                </td>
                <td className="rp-center rp-nowrap">{formatDate(a.applied_at)}</td>
                <td className="rp-center">
                  <span className="pl-badge" data-s={a.status}>{STATUS_LABEL[a.status]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows && rows.length === 0 && (
          <div className="rp-empty">
            <strong>Tidak ada data laporan</strong>
            <span>{filtered ? "Tidak ada pelamar yang cocok dengan filter saat ini." : "Belum ada pelamar yang tercatat."}</span>
            {filtered && (
              <button type="button" className="rp-btn ghost" onClick={onReset}>
                Reset filter
              </button>
            )}
          </div>
        )}
      </div>

      <TableFooter {...view} noun="pelamar" onPage={onPage} />
    </>
  );
}