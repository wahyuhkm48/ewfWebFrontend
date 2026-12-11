import { api } from "@/lib/api";
import type { Instrument, LiveResponse, CompareRow, StatsResponse } from "./types";

export async function getInstruments(signal?: AbortSignal) {
  const res = await api<{ data: Instrument[] }>("/market/instruments", { signal });
  return res.data;
}

export function getLive(signal?: AbortSignal) {
  return api<LiveResponse>("/market/live", { signal, cache: "no-store" });
}

export async function getCompare(signal?: AbortSignal) {
  const res = await api<{ data: CompareRow[] }>("/market/compare", { signal });
  return res.data;
}

export function getStats(slug: string, days = 90, signal?: AbortSignal) {
  return api<StatsResponse>(`/market/${slug}/stats?days=${days}`, { signal });
}