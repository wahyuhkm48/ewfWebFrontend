import { backendRequest } from "@/lib/backend";
import type { ApplicantListResponse } from "../pelamar/types";
import type { FetchedReport, RecruitmentReport, ServerFilters, ServerStats } from "./types";

/** Batas per halaman di API pelamar. */
const PER_PAGE = 50;
/** Batas halaman yang diambil sekaligus (API dibatasi 60 permintaan/menit per akun). */
const MAX_PAGES = 20;
const BATCH = 4;

const FILTER_KEYS = ["job", "type", "status", "source", "from", "to"] as const;

/** Filter yang terisi saja, sebagai query string. */
function filterParams(f: ServerFilters): URLSearchParams {
  const qs = new URLSearchParams();

  for (const key of FILTER_KEYS) {
    if (f[key]) qs.set(key, f[key]);
  }

  return qs;
}

function pageUrl(f: ServerFilters, page: number) {
  const qs = filterParams(f);
  qs.set("page", String(page));
  qs.set("per_page", String(PER_PAGE));

  // Stats hanya dibutuhkan dari halaman pertama
  if (page > 1) qs.set("without_stats", "1");

  return `/admin/applicants?${qs}`;
}

/**
 * Mengambil semua pelamar yang cocok dengan filter (halaman demi halaman).
 * Dipakai untuk tab rincian, pencarian, dan export rincian.
 */
export async function fetchReport(f: ServerFilters, signal?: AbortSignal): Promise<FetchedReport> {
  const get = (page: number) => backendRequest<ApplicantListResponse>(pageUrl(f, page), { signal });

  const first = await get(1);
  const lastPage = Math.min(first.meta.last_page, MAX_PAGES);
  const rows = [...first.data];

  for (let start = 2; start <= lastPage; start += BATCH) {
    const pages = Array.from({ length: Math.min(BATCH, lastPage - start + 1) }, (_, i) => start + i);
    const chunk = await Promise.all(pages.map(get));

    for (const res of chunk) rows.push(...res.data);
  }

  return { rows, total: first.meta.total, truncated: first.meta.last_page > MAX_PAGES };
}

/** Ringkasan, rekap per posisi, dan tren harian yang dihitung PostgreSQL dalam satu permintaan. */
export async function fetchRecruitment(f: ServerFilters, signal?: AbortSignal): Promise<ServerStats> {
  const qs = filterParams(f).toString();
  const res = await backendRequest<RecruitmentReport>(`/admin/reports/recruitment${qs ? `?${qs}` : ""}`, { signal });
  const s = res.summary;

  return {
    summary: {
      total: s.total,
      inProcess: s.in_process,
      accepted: s.accepted,
      rejected: s.rejected,
      fromUser: s.from_user,
      manual: s.manual,
      counts: s.counts,
    },
    recap: res.recap,
    trend: res.trend,
  };
}