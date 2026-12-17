import { backendRequest } from "@/lib/backend";
import type { Assumptions } from "./model";

export type SavedScenario = { id: number; name: string; assumptions: Assumptions };

/** Periode dan filter KPI tempat skenario berlaku. */
export type ScenarioContext = { from: string; to: string; type: string | null; job_id: number | null };

const BASE = "/admin/executive/what-if-scenarios";

export async function fetchScenarios(c: ScenarioContext, signal?: AbortSignal): Promise<SavedScenario[]> {
  const qs = new URLSearchParams({ from: c.from, to: c.to });

  if (c.type) qs.set("type", c.type);
  if (c.job_id) qs.set("job_id", String(c.job_id));

  return (await backendRequest<{ data: SavedScenario[] }>(`${BASE}?${qs}`, { signal })).data;
}

export async function createScenario(c: ScenarioContext, name: string, assumptions: Assumptions): Promise<SavedScenario> {
  const res = await backendRequest<{ data: SavedScenario }>(BASE, {
    method: "POST",
    body: JSON.stringify({ ...c, name, assumptions }),
  });

  return res.data;
}

export function deleteScenario(id: number): Promise<void> {
  return backendRequest<void>(`${BASE}/${id}`, { method: "DELETE" });
}