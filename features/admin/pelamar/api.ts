import { backendRequest } from "@/lib/backend";
import type {
  Applicant,
  ApplicantInput,
  ApplicantListResponse,
  ApplicantStatus,
  JobOption,
  ListParams,
} from "./types";

function request<T>(path: string, init?: RequestInit): Promise<T> {
  return backendRequest<T>(`/admin/applicants${path}`, init);
}

export function fetchApplicants(p: ListParams): Promise<ApplicantListResponse> {
  const qs = new URLSearchParams({ page: String(p.page), per_page: "10" });
  if (p.q) qs.set("q", p.q);
  if (p.job) qs.set("job", p.job);
  if (p.type) qs.set("type", p.type);
  if (p.status) qs.set("status", p.status);
  if (p.source) qs.set("source", p.source);
  if (p.from) qs.set("from", p.from);
  if (p.to) qs.set("to", p.to);
  return request<ApplicantListResponse>(`?${qs}`);
}

export async function fetchOptions(): Promise<JobOption[]> {
  return (await request<{ data: JobOption[] }>("/options")).data;
}

export async function fetchApplicant(id: string): Promise<Applicant> {
  return (await request<{ data: Applicant }>(`/${id}`)).data;
}

function toPayload(input: ApplicantInput) {
  return {
    ...input,
    job_posting_id: Number(input.job_posting_id),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
  };
}

export async function createApplicant(input: ApplicantInput): Promise<Applicant> {
  const res = await request<{ data: Applicant }>("", { method: "POST", body: JSON.stringify(toPayload(input)) });
  return res.data;
}

export async function updateApplicant(id: string, input: ApplicantInput): Promise<Applicant> {
  const res = await request<{ data: Applicant }>(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(toPayload(input)),
  });
  return res.data;
}

export async function setApplicantStatus(
  id: number,
  status: ApplicantStatus,
  notes?: string,
): Promise<Applicant> {
  const res = await request<{ data: Applicant }>(`/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(notes === undefined ? { status } : { status, notes }),
  });
  return res.data;
}

/** Tautan sementara (±5 menit) untuk membuka dokumen pelamar. */
export async function getDocumentUrl(applicantId: number, documentId: number): Promise<string> {
  const res = await request<{ data: { url: string } }>(`/${applicantId}/documents/${documentId}/link`);
  return res.data.url;
}

export function deleteApplicant(id: number): Promise<void> {
  return request<void>(`/${id}`, { method: "DELETE" });
}