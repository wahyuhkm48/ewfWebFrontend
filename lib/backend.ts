import { BACKEND_PROXY } from "@/lib/api";

export class BackendError extends Error {
  status: number;
  fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Memanggil API Laravel lewat perantara Next.js (token ada di cookie httpOnly). */
export async function backendRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(`${BACKEND_PROXY}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new BackendError(0, "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.");
  }

  if (res.status === 401) {
    window.location.replace("/masuk");
    throw new BackendError(401, "Sesi berakhir. Silakan masuk kembali.");
  }

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const fields: Record<string, string> = {};
    for (const [key, msgs] of Object.entries(body.errors ?? {})) {
      fields[key] = (msgs as string[])[0];
    }
    throw new BackendError(res.status, body.message ?? "Terjadi kesalahan. Silakan coba lagi.", fields);
  }

  return body as T;
}