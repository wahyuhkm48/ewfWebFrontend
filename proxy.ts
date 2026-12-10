import { NextResponse, type NextRequest } from "next/server";
import { ROLE_COOKIE, SESSION_COOKIE } from "@/lib/server/session";
import { ADMIN_BASE, USER_BASE } from "@/lib/routes";

/**
 * Penyaring cepat di edge (UX saja). Keamanan sebenarnya tetap di Laravel:
 * middleware "auth:sanctum" dan "admin" membalas 401/403.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!request.cookies.has(SESSION_COOKIE)) {
    const url = new URL("/masuk", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const role = request.cookies.get(ROLE_COOKIE)?.value;
  const inUserArea = pathname === USER_BASE || pathname.startsWith(`${USER_BASE}/`);
  const inAdminArea = !inUserArea && (pathname === ADMIN_BASE || pathname.startsWith(`${ADMIN_BASE}/`));

  if (inAdminArea && role === "user") return NextResponse.redirect(new URL(USER_BASE, request.url));
  if (inUserArea && role === "admin") return NextResponse.redirect(new URL(ADMIN_BASE, request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/user/dashboard/:path*"],
};