"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { landingFor, resendOtp, verifyEmail } from "../api";

export default function VerifyForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    const saved = sessionStorage.getItem("ewf_verify_email");
    if (!saved) router.replace("/masuk");
    else setEmail(saved);
  }, [router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || code.length !== 6) return;
    setError(null);
    setLoading(true);

    try {
      const res = await verifyEmail({ email, code });
      sessionStorage.removeItem("ewf_verify_email");
      const next = new URLSearchParams(window.location.search).get("next");
      if (res.user) router.replace(landingFor(res.user.role, next));
    } catch (err) {
      setLoading(false);
      setError(
        err instanceof ApiError
          ? err.status === 429 ? "Terlalu banyak percobaan. Coba lagi sebentar lagi." : err.message
          : "Tidak dapat terhubung ke server.",
      );
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setError(null);
    try {
      await resendOtp({ email });
      setInfo("Kode baru sudah dikirim. Periksa inbox atau folder spam.");
      setCooldown(60);
    } catch {
      setError("Gagal mengirim ulang kode. Coba lagi.");
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-sm px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Verifikasi email</h1>
      <p className="mt-2 text-sm text-muted">
        Masukkan 6 angka yang kami kirim ke <b>{email}</b>. Kode berlaku 10 menit.
      </p>

      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        placeholder="123456"
        className="mt-6 w-full rounded-full border-2 border-ink bg-white px-5 py-3 text-center text-2xl font-bold tracking-[0.5em] text-ink outline-none focus:border-brand"
      />

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-bear/10 px-4 py-3 text-[13px] font-medium text-bear">
          {error}
        </p>
      )}
      {info && (
        <p role="status" className="mt-4 rounded-2xl bg-sapphire/10 px-4 py-3 text-[13px] font-medium text-sapphire">
          {info}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || code.length !== 6}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-[15px] font-semibold text-white disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Memeriksa...
          </>
        ) : (
          "Verifikasi"
        )}
      </button>

      <button
        type="button"
        onClick={resend}
        disabled={cooldown > 0}
        className="mt-4 w-full text-sm font-semibold text-brand disabled:text-muted"
      >
        {cooldown > 0 ? `Kirim ulang kode (${cooldown}d)` : "Kirim ulang kode"}
      </button>
    </form>
  );
}