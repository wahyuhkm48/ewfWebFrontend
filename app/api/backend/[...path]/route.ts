import { NextResponse, type NextRequest } from "next/server";
import { backendUrl, clientHeaders } from "@/lib/server/backend";
import { SESSION_COOKIE, endSession, isSameOrigin } from "@/lib/server/session";

export const dynamic = "force-dynamic";

// Endpoint penghasil token hanya boleh lewat /api/session/*, supaya token tidak sampai ke browser
const BLOCKED = new Set(["auth/login", "auth/register", "auth/verify-email", "auth/resend-otp"]);

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = path.join("/");
  const unsafe = path.some((s) => s === "." || s === ".." || /[\\/%]/.test(s));

  if (unsafe || BLOCKED.has(target)) {
    return NextResponse.json({ message: "Tidak ditemukan." }, { status: 404 });
  }

  const mutating = request.method !== "GET" && request.method !== "HEAD";

  if (mutating && !isSameOrigin(request)) {
    return NextResponse.json({ message: "Permintaan ditolak." }, { status: 403 });
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token) {
    return NextResponse.json({ message: "Sesi berakhir. Silakan masuk kembali." }, { status: 401 });
  }

  const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token}`, ...clientHeaders(request) });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  // Isi request dibaca penuh (batas Vercel ±4,5 MB) agar Content-Length terkirim ke Laravel
  const body = mutating ? await request.arrayBuffer() : undefined;

  let upstream: Response;
  try {
    upstream = await fetch(`${backendUrl(`/${target}`)}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: body && body.byteLength > 0 ? body : undefined,
      cache: "no-store",
      redirect: "manual",
    });
  } catch {
    return NextResponse.json(
      { message: "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi." },
      { status: 502 },
    );
  }

  const res = new NextResponse(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });

  // Token ditolak atau kedaluwarsa: cookie dihapus supaya pengguna diarahkan masuk lagi
  if (upstream.status === 401) endSession(res);

  return res;
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };