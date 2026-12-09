"use client";

import { useEffect, useState } from "react";
import { fetchMe } from "@/features/auth/api";
import { fetchAudit, type AuditResponse } from "../audit/api";
import { fetchBoard } from "../jadwal/api";
import type { BoardResponse } from "../jadwal/types";
import { todayISO } from "../laporan/report";
import { fetchJobs } from "../lowongan/api";
import type { JobListResponse } from "../lowongan/types";
import { fetchApplicants } from "../pelamar/api";
import type { ApplicantListResponse } from "../pelamar/types";

type State = {
  name?: string;
  applicants?: ApplicantListResponse;
  jobs?: JobListResponse;
  board?: BoardResponse;
  activity?: AuditResponse;
  failedLogins?: number;
  errors: string[];
};

export function useBerandaAdmin() {
  const [state, setState] = useState<State>({ errors: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = <T,>(label: string, request: Promise<T>, toState: (data: T) => Partial<State>) => {
      request
        .then((data) => !cancelled && setState((s) => ({ ...s, ...toState(data) })))
        .catch(() => !cancelled && setState((s) => ({ ...s, errors: [...s.errors, label] })));
    };

    load("profil", fetchMe(), (u) => ({ name: u.name }));
    load("pelamar", fetchApplicants({ page: 1, q: "", job: "", type: "", status: "", source: "", from: "", to: "" }), (applicants) => ({ applicants }));
    load("lowongan", fetchJobs({ page: 1, q: "", type: "", status: "" }), (jobs) => ({ jobs }));
    load("interview", fetchBoard(), (board) => ({ board }));
    load("aktivitas", fetchAudit({ per_page: 6 }), (activity) => ({ activity }));
    load("login gagal", fetchAudit({ action: "login", status: "failed", from: todayISO(), per_page: 1 }), (r) => ({ failedLogins: r.total }));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => {
    setState({ errors: [] });
    setAttempt((n) => n + 1);
  };

  return { ...state, retry };
}