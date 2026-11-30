import type { ApplicationStatus } from "./types";

export const STEPS = ["Terkirim", "Ditinjau", "Interview", "Keputusan"];

export const STATUS: Record<
  ApplicationStatus,
  { label: string; badge: string; step: number; note: string }
> = {
  baru: {
    label: "Terkirim",
    badge: "bg-slate-100 text-slate-700",
    step: 0,
    note: "Lamaran Anda sudah kami terima dan menunggu untuk ditinjau.",
  },
  screening: {
    label: "Sedang ditinjau",
    badge: "bg-blue-50 text-blue-700",
    step: 1,
    note: "Tim kami sedang meninjau profil dan dokumen Anda.",
  },
  interview: {
    label: "Tahap interview",
    badge: "bg-orange-50 text-orange-700",
    step: 2,
    note: "Anda lolos ke tahap interview. Pantau email dan nomor telepon Anda untuk informasi berikutnya.",
  },
  diterima: {
    label: "Diterima",
    badge: "bg-green-50 text-green-700",
    step: 3,
    note: "Selamat, Anda diterima. Pantau email dan nomor telepon Anda untuk langkah berikutnya.",
  },
  ditolak: {
    label: "Belum berhasil",
    badge: "bg-red-50 text-red-700",
    step: 3,
    note: "Terima kasih sudah melamar. Untuk kali ini kami belum bisa melanjutkan lamaran Anda.",
  },
};