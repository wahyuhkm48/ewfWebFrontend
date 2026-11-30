import { api, ApiError } from "@/lib/api";
import type { Job, JobListResponse } from "./types";

/** Banyak lowongan yang diambil sekaligus. Penyaringan dan halaman dikerjakan di browser. */
const FETCH_LIMIT = 100;

export function fetchOpenJobs(signal?: AbortSignal) {
  return api<JobListResponse>(`/jobs?per_page=${FETCH_LIMIT}&sort=terbaru`, {
    signal,
    cache: "no-store",
  });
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