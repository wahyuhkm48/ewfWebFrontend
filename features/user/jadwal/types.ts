import type { JobType } from "../lowongan/types";

export type MyInterview = {
  id: number;
  status: "dijadwalkan" | "selesai" | "dibatalkan";
  date: string; // "2026-12-10" (WIB)
  time: string; // "14:30"
  end_time: string;
  duration_minutes: number;
  mode: "online" | "offline";
  location: string;
  interviewer: string | null;
  notes: string | null;
  is_past: boolean;
  job: { id: number; title: string; type: JobType } | null;
};

export type MySchedule = { active: MyInterview[]; history: MyInterview[] };