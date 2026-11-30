import { clearSession, getToken } from "@/features/auth/api";
import { apiUrl } from "@/lib/api";

export class UserApiError extends Error {
  status: number;
  fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Seperti fetch biasa, tetapi menyertakan token dan menerjemahkan error validasi per isian. */
export async function userRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        // Untuk FormData, browser mengisi Content-Type (beserta boundary) sendiri
        ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${getToken() ?? ""}`,
        ...init.headers,
      },
    });
  } catch {
    throw new UserApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.");
  }

  if (res.status === 401) {
    clearSession();
    window.location.replace("/masuk");
    throw new UserApiError(401, "Sesi berakhir. Silakan masuk kembali.");
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const fields: Record<string, string> = {};
    for (const [key, msgs] of Object.entries(body.errors ?? {})) {
      fields[key] = (msgs as string[])[0];
    }
    throw new UserApiError(res.status, body.message ?? "Terjadi kesalahan. Silakan coba lagi.", fields);
  }

  return body as T;
}