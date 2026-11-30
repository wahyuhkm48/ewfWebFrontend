import type { DocumentType } from "@/features/shared/documents";

export type JobType = "kerja" | "magang";

export type Job = {
  id: number;
  title: string;
  type: JobType;
  location: string | null;
  description: string | null;
  quota: number;
  deadline: string; // "2026-12-31"
  days_left: number; // negatif = sudah lewat
  is_open: boolean;
  is_new: boolean;
  required_documents: DocumentType[];
  is_full: boolean; // kuota pelamar sudah terpenuhi
};

export type JobCounts = { total: number; kerja: number; magang: number };

export type JobListResponse = {
  data: Job[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    from: number | null;
    to: number | null;
  };
  counts: JobCounts;
};

export type ListParams = {
  page: number;
  q: string;
  type: "" | JobType;
  sort: "terbaru" | "segera-tutup";
};