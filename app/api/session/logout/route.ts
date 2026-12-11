import { NextResponse, type NextRequest } from "next/server";
import { backendUrl, clientHeaders } from "@/lib/server/backend";
import { SESSION_COOKIE, endSession, isSameOrigin } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Permintaan ditolak." }, { status: 403 });
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      // Cabut token di Laravel supaya tidak bisa dipakai lagi
      await fetch(backendUrl("/auth/logout"), {
        method: "POST",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}`, ...clientHeaders(request) },
        cache: "no-store",
      });
    } catch {
      // Server tidak terjangkau: token tetap kedaluwarsa sendiri
    }
  }

  const res = NextResponse.json({ message: "Berhasil keluar." });
  endSession(res);

  return res;
}