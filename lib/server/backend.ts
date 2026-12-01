/** Alamat Laravel (sudah termasuk /api/v1). Hanya dibaca di server. */
export function backendUrl(path: string): string {
  const base = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

  if (!base) throw new Error("API_URL belum diatur.");

  return `${base.replace(/\/$/, "")}${path}`;
}