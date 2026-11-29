import { api, ApiError } from "@/lib/api";
import type { Job, JobListResponse, ListParams } from "./types";

export const PER_PAGE = 12; // habis dibagi 2 dan 3 kolom, jadi grid selalu rapi

export function fetchJobs(p: ListParams, signal?: AbortSignal) {
  const qs = new URLSearchParams({
    page: String(p.page),
    per_page: String(PER_PAGE),
    sort: p.sort,
  });
  if (p.q) qs.set("q", p.q);
  if (p.type) qs.set("type", p.type);

  return api<JobListResponse>(`/jobs?${qs}`, { signal, cache: "no-store" });
}

export async function fetchJob(id: string, signal?: AbortSignal): Promise<Job> {
  const res = await api<{ data: Job }>(`/jobs/${encodeURIComponent(id)}`, {
    signal,
    cache: "no-store",
  });
  return res.data;
}

/** Pesan error yang ramah untuk ditampilkan ke pengguna. */
export function messageOf(e: unknown) {
  if (e instanceof ApiError) return e.message;
  return "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.";
}