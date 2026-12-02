import type { JobType } from "../lowongan/types";

export type InterviewMode = "online" | "offline";
export type InterviewStatus = "dijadwalkan" | "selesai" | "dibatalkan";

type JobRef = { id: number; title: string; type: JobType } | null;

/** Pelamar berstatus Screening yang menunggu dijadwalkan. */
export type QueueItem = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  applied_at: string;
  source: "user" | "manual";
  documents_count?: number;
  job: JobRef;
};

export type Interview = {
  id: number;
  status: InterviewStatus;
  date: string; // "2026-12-10" (WIB)
  time: string; // "14:30"
  end_time: string;
  duration_minutes: number;
  mode: InterviewMode;
  location: string;
  interviewer: string | null;
  notes: string | null;
  is_past: boolean; // waktunya sudah lewat
  applicant: { id: number; name: string; email: string; phone: string | null; source: "user" | "manual" };
  job: JobRef;
};

export type InterviewInput = {
  date: string;
  time: string;
  duration_minutes: number;
  mode: InterviewMode;
  location: string;
  interviewer: string;
  notes: string;
};

export type BoardResponse = {
  data: { queue: QueueItem[]; active: Interview[]; history: Interview[] };
  stats: { queue: number; active: number; today: number; done: number };
  today: string; // tanggal hari ini (WIB), batas awal pemilihan tanggal
};