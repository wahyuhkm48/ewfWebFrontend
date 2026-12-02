import { backendRequest } from "@/lib/backend";
import type { BoardResponse, Interview, InterviewInput } from "./types";

export const fetchBoard = () => backendRequest<BoardResponse>("/admin/interviews");

export async function createInterview(input: InterviewInput & { applicant_id: number }): Promise<Interview> {
  const res = await backendRequest<{ data: Interview }>("/admin/interviews", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateInterview(id: number, input: InterviewInput): Promise<Interview> {
  const res = await backendRequest<{ data: Interview }>(`/admin/interviews/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export const cancelInterview = (id: number) =>
  backendRequest<{ data: Interview }>(`/admin/interviews/${id}/cancel`, { method: "PATCH" });

export const completeInterview = (id: number) =>
  backendRequest<{ data: Interview }>(`/admin/interviews/${id}/complete`, { method: "PATCH" });