import { formatDate } from "@/lib/format";
import type { Job, JobType } from "./types";

export const TYPE_LABEL: Record<JobType, string> = {
  kerja: "Kerja",
  magang: "Magang",
};

export const TYPE_STYLE: Record<JobType, string> = {
  kerja: "bg-slate-100 text-slate-700",
  magang: "bg-orange-50 text-orange-700",
};

type Tone = "calm" | "soon" | "urgent" | "closed";

export const TONE_STYLE: Record<Tone, string> = {
  calm: "text-slate-500",
  soon: "text-amber-700",
  urgent: "text-red-600",
  closed: "text-slate-400",
};

/** Kalimat sisa waktu yang enak dibaca, plus tingkat urgensinya. */
export function deadlineInfo(job: Pick<Job, "days_left" | "deadline" | "is_open">): {
  text: string;
  tone: Tone;
} {
  if (!job.is_open) return { text: "Sudah ditutup", tone: "closed" };
  if (job.days_left === 0) return { text: "Tutup hari ini", tone: "urgent" };
  if (job.days_left === 1) return { text: "Tutup besok", tone: "urgent" };
  if (job.days_left <= 7) return { text: `Tutup ${job.days_left} hari lagi`, tone: "soon" };
  return { text: `Lamar sebelum ${formatDate(job.deadline)}`, tone: "calm" };
}