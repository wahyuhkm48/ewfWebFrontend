import { backendRequest } from "@/lib/backend";
import type { JobInput, JobListResponse, JobPosting, ListParams } from "./types";

function request<T>(path: string, init?: RequestInit): Promise<T> {
  return backendRequest<T>(`/admin/job-postings${path}`, init);
}

export function fetchJobs(p: ListParams): Promise<JobListResponse> {
  const qs = new URLSearchParams({ page: String(p.page), per_page: "10" });
  if (p.q) qs.set("q", p.q);
  if (p.type) qs.set("type", p.type);
  if (p.status) qs.set("status", p.status);
  return request<JobListResponse>(`?${qs}`);
}

export async function fetchJob(id: string): Promise<JobPosting> {
  return (await request<{ data: JobPosting }>(`/${id}`)).data;
}

export async function createJob(input: JobInput): Promise<JobPosting> {
  const res = await request<{ data: JobPosting }>("", { method: "POST", body: JSON.stringify(input) });
  return res.data;
}

export async function updateJob(id: string, input: JobInput): Promise<JobPosting> {
  const res = await request<{ data: JobPosting }>(`/${id}`, { method: "PUT", body: JSON.stringify(input) });
  return res.data;
}

export async function setJobStatus(id: number, isActive: boolean): Promise<JobPosting> {
  const res = await request<{ data: JobPosting }>(`/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ is_active: isActive }),
  });
  return res.data;
}

export function deleteJob(id: number): Promise<void> {
  return request<void>(`/${id}`, { method: "DELETE" });
}