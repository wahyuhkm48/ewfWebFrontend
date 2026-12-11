import type { Applicant, ApplicantStatus, ListParams } from "../pelamar/types";

/** Filter yang dikirim ke API. Pencarian (q) dilakukan di browser, jadi tidak ikut di sini. */
export type ServerFilters = {
  job: string;
  type: ListParams["type"];
  status: ListParams["status"];
  source: ListParams["source"];
  from: string;
  to: string;
};

export type ReportTab = "rincian" | "posisi";

export type SortDir = "asc" | "desc";
export type Sort<K extends string> = { key: K; dir: SortDir };

export type StatusCounts = Record<ApplicantStatus, number>;

export type Summary = {
  total: number;
  inProcess: number;
  accepted: number;
  rejected: number;
  fromUser: number;
  manual: number;
  counts: StatusCounts;
};

export type Granularity = "day" | "week" | "month";

export type TrendBucket = {
  key: string;
  /** Label singkat di sumbu X */
  label: string;
  /** Judul lengkap di tooltip */
  title: string;
  count: number;
};

export type RecapRow = {
  id: number;
  title: string;
  type: "kerja" | "magang" | null;
  total: number;
  counts: StatusCounts;
  /** Diterima / total (0-100) */
  rate: number;
};

export type FetchedReport = {
  rows: Applicant[];
  /** Jumlah baris yang cocok di server (bisa lebih besar dari rows bila dibatasi) */
  total: number;
  truncated: boolean;
};

export type DetailKey = "name" | "job" | "type" | "source" | "date" | "status";
export type RecapKey = "title" | "total" | "baru" | "screening" | "interview" | "diterima" | "ditolak" | "rate";

/** Satu tanggal pada tren harian dari server (tanggal tanpa pelamar tetap ada, count 0). */
export type TrendPoint = { date: string; count: number };

/** Bentuk respons GET /admin/reports/recruitment (snake_case dari Laravel). */
export type RecruitmentReport = {
  summary: {
    total: number;
    in_process: number;
    accepted: number;
    rejected: number;
    from_user: number;
    manual: number;
    counts: StatusCounts;
  };
  recap: RecapRow[];
  trend: TrendPoint[];
};

/** Hasil fetchRecruitment setelah disesuaikan ke tipe frontend. */
export type ServerStats = {
  summary: Summary;
  recap: RecapRow[];
  trend: TrendPoint[];
};