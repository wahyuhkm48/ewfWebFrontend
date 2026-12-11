import { NextResponse } from "next/server";
import { backendUrl, clientHeaders } from "./backend";
import { isSameOrigin, startSession } from "./session";

/** Masuk atau daftar ke Laravel, lalu simpan token di cookie httpOnly. */
export async function authenticate(request: Request, path: "/auth/login" | "/auth/register") {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Permintaan ditolak." }, { status: 403 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(backendUrl(path), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", ...clientHeaders(request) },
      body: await request.text(),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { message: "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi." },
      { status: 502 },
    );
  }

  const data = await upstream.json().catch(() => ({}));

  if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });

  // Token hanya masuk ke cookie httpOnly dan tidak pernah dikirim ke JavaScript browser
  const res = NextResponse.json({ user: data.user }, { status: upstream.status });
  startSession(res, data.token, data.user.role);

  return res;
}