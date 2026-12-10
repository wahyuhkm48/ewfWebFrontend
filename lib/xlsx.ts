/** Pembuat file Excel (.xlsx) bersama untuk admin dan halaman publik. exceljs dimuat hanya saat dipakai. */

export type Cell = string | number | Date | null;
export type Column = { header: string; width: number; align?: "left" | "center"; numFmt?: string };
export type Sheet = { name: string; columns: Column[]; rows: Cell[][] };

/** "2026-12-01" menjadi tanggal Excel. UTC dipakai agar tidak bergeser sehari. */
export function excelDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

const textLength = (v: Cell) => (v instanceof Date ? 10 : String(v ?? "").length);

/** Lebar kolom mengikuti isi terpanjang, dengan batas minimum dan maksimum. */
function fitWidth(column: Column, values: Cell[]): number {
  const longest = Math.max(column.header.length, ...values.map(textLength));
  return Math.min(Math.max(column.width, longest + 4), 50);
}

export async function downloadXlsx(filename: string, sheet: Sheet) {
  // Dimuat hanya saat tombol ekspor ditekan
  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  const ws = book.addWorksheet(sheet.name, {
    views: [{ state: "frozen", ySplit: 1 }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  ws.addRow(sheet.columns.map((c) => c.header));
  sheet.rows.forEach((r) => ws.addRow(r));

  const widths = sheet.columns.map((c, i) => fitWidth(c, sheet.rows.map((r) => r[i])));

  sheet.columns.forEach((c, i) => {
    const column = ws.getColumn(i + 1);
    column.width = widths[i];
    if (c.numFmt) column.numFmt = c.numFmt;
  });

  const border = { style: "thin", color: { argb: "FFD9DEE7" } } as const;

  ws.eachRow((row, rowNumber) => {
    const isHeader = rowNumber === 1;

    // Tinggi baris ditambah bila ada teks yang harus turun ke baris baru
    const lines = isHeader
      ? 1
      : Math.max(
          1,
          ...sheet.rows[rowNumber - 2].map((v, i) => Math.ceil(textLength(v) / (widths[i] - 2))),
        );
    row.height = isHeader ? 24 : Math.max(20, lines * 16);

    row.eachCell({ includeEmpty: true }, (cell, col) => {
      cell.border = { top: border, bottom: border, left: border, right: border };
      cell.alignment = {
        vertical: "middle",
        horizontal: isHeader ? "center" : (sheet.columns[col - 1].align ?? "left"),
        wrapText: true,
      };
      if (isHeader) {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEC7013" } };
      }
    });
  });

  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columns.length } };

  const buffer = await book.xlsx.writeBuffer();
  const url = URL.createObjectURL(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}