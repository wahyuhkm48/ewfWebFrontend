"use client";

import { useEffect, useState } from "react";
import { getCompare } from "@/features/shared/market/api";
import type { CompareRow } from "@/features/shared/market/types";

const pct = (v: number | null) => (v === null ? "-" : `${v > 0 ? "+" : ""}${v.toFixed(2)}%`);

export default function CompareTable() {
  const [rows, setRows] = useState<CompareRow[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    getCompare(ctrl.signal)
      .then(setRows)
      .catch((e) => {
        if (e?.name !== "AbortError") setError(true);
      });
    return () => ctrl.abort();
  }, []);

  if (error) return <p>Perbandingan instrumen belum bisa dimuat.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Instrumen</th>
          <th>Close</th>
          <th>Harian</th>
          <th>20 hari</th>
          <th>MA5 / MA20</th>
          <th>Tren</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.slug}>
            <td>{r.short}</td>
            <td>{r.close.toLocaleString("id-ID")}</td>
            <td>{pct(r.change_percent)}</td>
            <td>{pct(r.change_20d_percent)}</td>
            <td>
              {r.ma5?.toLocaleString("id-ID") ?? "-"} / {r.ma20?.toLocaleString("id-ID") ?? "-"}
            </td>
            <td>{r.trend}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}