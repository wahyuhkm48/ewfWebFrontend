import { backendRequest } from "@/lib/backend";

export type AuditLog = {
  id: number;
  actor_name: string | null;
  actor_email: string | null;
  role: string | null;
  action: string;
  module: string;
  description: string;
  status: "success" | "failed";
  ip_address: string | null;
  user_agent: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
};

export type Filters = { q: string; role: string; action: string; status: string; from: string; to: string };

export type AuditResponse = {
  data: AuditLog[];
  current_page: number;
  last_page: number;
  total: number;
  from: number | null;
  to: number | null;
  stats: { total: number; today: number; success: number; failed: number; users: number };
};

const query = (params: Record<string, string | number>) =>
  new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)]),
  ).toString();

export const fetchAudit = (params: Record<string, string | number>) =>
  backendRequest<AuditResponse>(`/admin/audit-logs?${query(params)}`);

export const fetchAuditExport = async (filters: Filters) =>
  (await backendRequest<{ data: AuditLog[] }>(`/admin/audit-logs/export?${query(filters)}`)).data;

export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Jakarta" })
    .format(new Date(iso));