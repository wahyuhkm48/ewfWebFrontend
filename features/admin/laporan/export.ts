import { excelDate, type Sheet } from "@/lib/xlsx";
import type { Applicant } from "../pelamar/types";
import { STATUS_OPTIONS } from "../pelamar/types";
import { STATUS_ORDER } from "./report";
import type { RecapRow } from "./types";

const STATUS_LABEL = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));
const TYPE_LABEL = { kerja: "Kerja", magang: "Magang" } as const;

export function applicantsSheet(rows: Applicant[]): Sheet {
  return {
    name: "Rincian Pelamar",
    columns: [
      { header: "No", width: 6, align: "center" },
      { header: "Nama", width: 22 },
      { header: "Email", width: 28 },
      { header: "Telepon", width: 20 },
      { header: "Posisi", width: 28 },
      { header: "Tipe", width: 10, align: "center" },
      { header: "Sumber", width: 13, align: "center" },
      { header: "Tanggal Melamar", width: 19, align: "center", numFmt: "dd/mm/yyyy" },
      { header: "Status", width: 14, align: "center" },
    ],
    rows: rows.map((a, i) => [
      i + 1,
      a.name,
      a.email,
      a.phone ?? "",
      a.job?.title ?? "",
      a.job ? TYPE_LABEL[a.job.type] : "",
      a.source === "user" ? "Pendaftar" : "Manual",
      excelDate(a.applied_at),
      STATUS_LABEL[a.status],
    ]),
  };
}

export function recapSheet(rows: RecapRow[]): Sheet {
  return {
    name: "Rekap per Posisi",
    columns: [
      { header: "No", width: 6, align: "center" },
      { header: "Posisi", width: 28 },
      { header: "Tipe", width: 10, align: "center" },
      { header: "Total Pelamar", width: 16, align: "center" },
      ...STATUS_ORDER.map((s) => ({ header: STATUS_LABEL[s], width: 14, align: "center" as const })),
      { header: "Rasio Diterima (%)", width: 22, align: "center" },
    ],
    rows: rows.map((r, i) => [
      i + 1,
      r.title,
      r.type ? TYPE_LABEL[r.type] : "",
      r.total,
      ...STATUS_ORDER.map((s) => r.counts[s]),
      Number(r.rate.toFixed(1)),
    ]),
  };
}