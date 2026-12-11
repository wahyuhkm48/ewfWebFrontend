import type { NextResponse } from "next/server";

export const SESSION_COOKIE = "ewf_session";
export const ROLE_COOKIE = "ewf_role";

const MAX_AGE_USER = 60 * 60 * 24 * 7; // sama dengan token pengguna di Laravel
const MAX_AGE_ADMIN = 60 * 60 * 8;     // sama dengan token admin

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function startSession(res: NextResponse, token: string, role: string) {
  const maxAge = role === "admin" ? MAX_AGE_ADMIN : MAX_AGE_USER;
  res.cookies.set(SESSION_COOKIE, token, { ...base, maxAge });
  res.cookies.set(ROLE_COOKIE, role, { ...base, maxAge });
}

export function endSession(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { ...base, maxAge: 0 });
  res.cookies.set(ROLE_COOKIE, "", { ...base, maxAge: 0 });
}

/** Permintaan yang mengubah data harus berasal dari situs ini (pertahanan tambahan selain SameSite=Lax). */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // bukan permintaan lintas situs dari browser

  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}