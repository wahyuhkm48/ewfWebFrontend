import { backendRequest } from "@/lib/backend";
import type { MySchedule } from "./types";

export async function fetchMySchedule(): Promise<MySchedule> {
  return (await backendRequest<{ data: MySchedule }>("/me/interviews")).data;
}