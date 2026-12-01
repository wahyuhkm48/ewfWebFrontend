import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_BASE, USER_BASE } from "@/lib/routes";

const SESSION_COOKIE = "ewf_session";
const ROLE_COOKIE = "ewf_role";

const within = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has(SESSION_COOKIE);
  const role = request.cookies.get(ROLE_COOKIE)?.value;

  const inAdmin = within(pathname, ADMIN_BASE);
  const inUser = within(pathname, USER_BASE);

  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));

  // Belum masuk: ke halaman masuk, ingat tujuan awalnya
  if ((inAdmin || inUser) && !signedIn) {
    return go(`/masuk?next=${encodeURIComponent(pathname + search)}`);
  }

  // Salah area untuk perannya
  if (signedIn && inAdmin && role === "user") return go(USER_BASE);
  if (signedIn && inUser && role === "admin") return go(ADMIN_BASE);

  // Sudah masuk tidak perlu melihat halaman masuk/daftar
  if (signedIn && (pathname === "/masuk" || pathname === "/daftar") && role) {
    return go(role === "admin" ? ADMIN_BASE : USER_BASE);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/user/dashboard/:path*", "/masuk", "/daftar"],
};