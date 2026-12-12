import { BACKEND_PROXY, SESSION_API, request } from "@/lib/api";
import { ADMIN_BASE, USER_BASE } from "@/lib/routes";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
};

/** Token tidak lagi dikirim ke browser; hanya data pengguna, atau perintah untuk verifikasi email. */
export type AuthResponse =
  | { user: AuthUser; requires_verification?: undefined }
  | { requires_verification: true; email: string; user?: undefined };
type Credentials = { email: string; password: string };

const post = async (path: string, body: object) => {
  const res = await request<AuthResponse>(`${SESSION_API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  clearSession(); // buang sisa sesi versi lama
  return res;
};

export const register = (c: Credentials) => post("/register", c);
export const login = (c: Credentials) => post("/login", c);
export const verifyEmail = (b: { email: string; code: string }) => post("/verify", b);
export const resendOtp = (b: { email: string }) => post("/resend", b);

/** Menghapus sisa sesi versi lama (token dan data pengguna di localStorage). */
export function clearSession() {
  try {
    localStorage.removeItem("ewf_token");
    localStorage.removeItem("ewf_user");
  } catch {
    // Penyimpanan diblokir; tidak ada yang perlu dihapus
  }
}

/** Halaman tujuan setelah masuk, sesuai peran. */
export const homePathFor = (role: AuthUser["role"]) => (role === "admin" ? ADMIN_BASE : USER_BASE);

/** Halaman yang tadi diminta (?next=) bila masih di area yang sesuai peran, jika tidak ke beranda perannya. */
export function landingFor(role: AuthUser["role"], next?: string | null) {
  const home = homePathFor(role);

  const safe =
    !!next && next.startsWith("/") && !next.startsWith("//") && (next === home || next.startsWith(`${home}/`));

  return safe ? next : home;
}

/** Memanggil API Laravel lewat Next.js. Token ada di cookie httpOnly dan ditambahkan di server. */
export function authApi<T>(path: string, init: RequestInit = {}) {
  return request<T>(`${BACKEND_PROXY}${path}`, init);
}

/** Data pengguna terbaru dari server (sumber kebenaran untuk peran). */
export async function fetchMe() {
  const { user } = await authApi<{ user: AuthUser }>("/auth/me");
  return user;
}

/** Cabut token di server dan hapus cookie sesi. */
export async function logout() {
  try {
    await request(`${SESSION_API}/logout`, { method: "POST" });
  } catch {
    // Server tidak terjangkau: token tetap kedaluwarsa sendiri
  }

  clearSession();
}