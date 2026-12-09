"use client";

import { useEffect, useState } from "react";
import { fetchMySchedule } from "../jadwal/api";
import type { MySchedule } from "../jadwal/types";
import { fetchMyApplications } from "../lamaran/api";
import type { MyApplication } from "../lamaran/types";
import { fetchOpenJobs } from "../lowongan/api";
import type { Job } from "../lowongan/types";
import { fetchProfile } from "../profil/api";
import type { ProfileData } from "../profil/types";

export type Load<T> = { data?: T; failed?: boolean };

type State = {
  greeting: string;
  profile: Load<ProfileData>;
  applications: Load<MyApplication[]>;
  schedule: Load<MySchedule>;
  jobs: Load<Job[]>;
};

const EMPTY: State = { greeting: "Halo", profile: {}, applications: {}, schedule: {}, jobs: {} };

function greetingNow() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" })
      .format(new Date()),
  );
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function useBeranda() {
  const [state, setState] = useState<State>(EMPTY);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    // Tiap bagian dimuat sendiri, jadi satu kegagalan tidak mengosongkan halaman
    function load<K extends "profile" | "applications" | "schedule" | "jobs">(
      key: K,
      request: Promise<NonNullable<State[K]["data"]>>,
    ) {
      request
        .then((data) => {
          if (!cancelled) setState((s) => ({ ...s, greeting: greetingNow(), [key]: { data } }));
        })
        .catch(() => {
          if (!cancelled) setState((s) => ({ ...s, [key]: { failed: true } }));
        });
    }

    load("profile", fetchProfile());
    load("applications", fetchMyApplications());
    load("schedule", fetchMySchedule());
    load("jobs", fetchOpenJobs().then((res) => res.data));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => {
    setState(EMPTY);
    setAttempt((n) => n + 1);
  };

  return { ...state, retry };
}