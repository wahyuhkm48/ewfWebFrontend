import { backendRequest } from "@/lib/backend";
import type { ApplicantListResponse } from "../pelamar/types";
import type { FetchedReport, ServerFilters } from "./types";

/** Batas per halaman di API pelamar. */
const PER_PAGE = 50;
/** Batas halaman yang diambil sekaligus (API dibatasi 60 permintaan/menit per akun). */
const MAX_PAGES = 20;
const BATCH = 4;

function pageUrl(f: ServerFilters, page: number) {
  const qs = new URLSearchParams({ page: String(page), per_page: String(PER_PAGE) });

  // Stats hanya dibutuhkan dari halaman pertama
  if (page > 1) qs.set("without_stats", "1");

  for (const key of ["job", "type", "status", "source", "from", "to"] as const) {
    if (f[key]) qs.set(key, f[key]);
  }

  return `/admin/applicants?${qs}`;
}

/**
 * Mengambil semua pelamar yang cocok dengan filter (halaman demi halaman),
 * supaya ringkasan, grafik, urutan, dan export dihitung dari data yang sama.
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