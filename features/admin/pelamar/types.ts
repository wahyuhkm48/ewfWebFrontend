import type { DocumentType, JobType } from "../lowongan/types";

export type Experience = {
  company: string;
  position: string;
  start: string;
  end: string | null;
  description: string | null;
};

export type ApplicantProfile = {
  phone: string | null;
  birth_date: string | null;
  city: string | null;
  address: string | null;
  education_level: string | null;
  institution: string | null;
  major: string | null;
  graduation_year: number | null;
  linkedin_url: string | null;
  about: string | null;
  experiences: Experience[];
};

export type ApplicantDocument = {
  id: number;
  type: DocumentType;
  name: string;
  mime: string;
  size: number;
};

export type ApplicantStatus = "baru" | "screening" | "interview" | "diterima" | "ditolak";

export const STATUS_OPTIONS: { value: ApplicantStatus; label: string }[] = [
  { value: "baru", label: "Baru Masuk" },
  { value: "screening", label: "Screening" },
  { value: "interview", label: "Interview" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
];

/** Status yang boleh dituju admin. Harus sama dengan aturan di backend (ApplicantStatus::next). */
const NEXT: Record<ApplicantStatus, ApplicantStatus[]> = {
  baru: ["screening", "ditolak"],
  screening: ["diterima", "ditolak"],
  interview: ["diterima", "ditolak"],
  diterima: ["ditolak"],
  ditolak: ["diterima"],
};

/** Pilihan dropdown: status sekarang ditambah status yang boleh dituju. */
export function statusChoices(current: ApplicantStatus) {
  return STATUS_OPTIONS.filter((o) => o.value === current || NEXT[current].includes(o.value));
}

/** Status awal untuk pelamar manual yang baru dicatat. */
export const INITIAL_STATUS_OPTIONS = STATUS_OPTIONS.filter((o) => o.value === "baru" || o.value === "screening");

/** Penjelasan singkat di bawah dropdown status. */
export const STATUS_HINT: Record<ApplicantStatus, string> = {
  baru: "Tinjau berkas pelamar, lalu pindahkan ke Screening atau tolak.",
  screening: "Status Interview terisi otomatis saat jadwal interview dibuat.",
  interview: "Setelah interview, putuskan: Diterima atau Ditolak.",
  diterima: "Keputusan akhir. Masih bisa dikoreksi menjadi Ditolak.",
  ditolak: "Keputusan akhir. Masih bisa dikoreksi menjadi Diterima.",
};

export type Applicant = {
  id: number;
  job_posting_id: number;
  name: string;
  email: string;
  phone: string | null;
  status: ApplicantStatus;
  applied_at: string; // "2026-11-28"
  notes: string | null;
  source: "user" | "manual";
  cover_letter: string | null;
  job: { id: number; title: string; type: JobType } | null;
  profile?: ApplicantProfile | null; // hanya di halaman detail
  documents?: ApplicantDocument[]; // hanya di halaman detail
};

export type ApplicantStats = {
  total: number;
  baru: number;
  screening: number;
  interview: number;
  diterima: number;
  ditolak: number;
  today: number;
  last7: { date: string; count: number }[];
};

export type ApplicantListResponse = {
  data: Applicant[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    from: number | null;
    to: number | null;
  };
  stats: ApplicantStats;
};

export type JobOption = { id: number; title: string; type: JobType; is_open: boolean };

export type ApplicantInput = {
  job_posting_id: string; // id lowongan sebagai string (nilai dropdown)
  name: string;
  email: string;
  phone: string;
  status: ApplicantStatus;
  applied_at: string;
  notes: string;
};

export type ListParams = {
  page: number;
  q: string;
  job: string;
  type: "" | JobType;
  status: "" | ApplicantStatus;
  source: "" | "user" | "manual";
  from: string;
  to: string;
};