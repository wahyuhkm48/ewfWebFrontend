import type { JobType } from "../lowongan/types";

export type ApplicationStatus = "baru" | "screening" | "interview" | "diterima" | "ditolak";

export type MyApplication = {
  id: number;
  status: ApplicationStatus;
  applied_at: string; // "2026-12-01"
  cover_letter: string | null;
  job: { id: number; title: string; type: JobType; location: string | null } | null;
};