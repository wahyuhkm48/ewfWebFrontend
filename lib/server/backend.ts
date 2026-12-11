/** Alamat Laravel (sudah termasuk /api/v1). Hanya dibaca di server. */
export function backendUrl(path: string): string {
  const base = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

  if (!base) throw new Error("API_URL belum diatur.");

  return `${base.replace(/\/$/, "")}${path}`;
}

/** IP dan user agent pengguna asli, dibubuhi rahasia bersama agar Laravel mau mempercayainya. */
export function clientHeaders(request: Request): Record<string, string> {
  const secret = process.env.PROXY_SHARED_SECRET;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";

  if (!secret || !ip) return {};

  return { "X-Proxy-Secret": secret, "X-Client-IP": ip, "X-Client-UA": request.headers.get("user-agent") ?? "" };
}