"use client";

import { useEffect, useState } from "react";
import { fetchMe } from "@/features/auth/api";

const FALLBACK_USER_NAME = "Member";

export function useUserName() {
  const [name, setName] = useState(FALLBACK_USER_NAME);

  useEffect(() => {
    let cancelled = false;

    fetchMe()
      .then((user) => {
        const trimmed = user.name.trim();
        if (!cancelled && trimmed) setName(trimmed);
      })
      .catch(() => undefined); // gagal memuat: pakai nama bawaan

    return () => {
      cancelled = true;
    };
  }, []);

  return name;
}