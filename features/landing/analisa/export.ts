import { excelDate, type Sheet } from "@/lib/xlsx";
import type { HistoryRow } from "@/features/shared/market/types";

const PRICE = "#,##0.00";

/** Lembar Excel riwayat harga, urut dari tanggal terbaru. */
export function historySheet(label: string, rows: HistoryRow[]): Sheet {
  return {
    // Nama sheet Excel maksimal 31 karakter dan tidak boleh berisi \ / ? * [ ] :
    name: label.replace(/[\\/?*[\]:]/g, "").slice(0, 31) || "Riwayat",
    columns: [
      { header: "Tanggal", width: 14, align: "center", numFmt: "dd/mm/yyyy" },
      { header: "Open", width: 12, align: "center", numFmt: PRICE },
      { header: "High", width: 12, align: "center", numFmt: PRICE },
      { header: "Low", width: 12, align: "center", numFmt: PRICE },
      { header: "Close", width: 12, align: "center", numFmt: PRICE },
      { header: "Perubahan", width: 12, align: "center", numFmt: PRICE },
      { header: "Perubahan %", width: 14, align: "center", numFmt: '0.00"%"' },
    ],
    rows: rows.map((r) => [
      excelDate(r.date),
      r.open,
      r.high,
      r.low,
      r.close,
      r.change,
      r.change_percent,
    ]),
  };
}