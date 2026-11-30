import { userRequest } from "../request";
import type { MyApplication } from "./types";

export async function fetchMyApplications(): Promise<MyApplication[]> {
  return (await userRequest<{ data: MyApplication[] }>("/me/applications")).data;
}

export async function applyToJob(jobId: number, coverLetter: string): Promise<MyApplication> {
  const res = await userRequest<{ data: MyApplication }>(`/jobs/${jobId}/apply`, {
    method: "POST",
    body: JSON.stringify({ cover_letter: coverLetter.trim() }),
  });
  return res.data;
}