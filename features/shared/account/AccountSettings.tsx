"use client";

import "./account.css";
import { useEffect, useState, type FormEvent } from "react";
import { fetchMe, type AuthUser } from "@/features/auth/api";
import { BackendError, backendRequest } from "@/lib/backend";

type Notice = { ok: boolean; text: string } | null;
type Errors = Record<string, string>;

const ROLE = { admin: "Administrator", user: "Pengguna" } as const;
const EMPTY = { current_password: "", password: "", password_confirmation: "" };

function Message({ notice }: Readonly<{ notice: Notice }>) {
  if (!notice) return null;
  return <p role={notice.ok ? "status" : "alert"} className={notice.ok ? "ac-ok" : "lw-error"}>{notice.text}</p>;
}

export default function AccountSettings() {
  const [me, setMe] = useState<AuthUser | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [nameNotice, setNameNotice] = useState<Notice>(null);
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pwNotice, setPwNotice] = useState<Notice>(null);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((u) => {
        if (cancelled) return;
        setMe(u);
        setName(u.name);
      })
      .catch(() => !cancelled && setLoadError(true));
    return () => { cancelled = true; };
  }, []);

  if (loadError) return <section className="shell-page ac"><p className="lw-error" role="alert">Data akun belum bisa dimuat. Muat ulang halaman.</p></section>;
  if (!me) return <section className="shell-page ac" aria-busy="true"><div className="lw-skel" style={{ width: "100%", height: 220 }} /></section>;

  const nameChanged = name.trim() !== me.name;

  async function saveName(e: FormEvent) {
    e.preventDefault();
    setSavingName(true);
    setNameNotice(null);
    try {
      const { user } = await backendRequest<{ user: AuthUser }>("/auth/me", { method: "PATCH", body: JSON.stringify({ name }) });
      setMe(user);
      setName(user.name);
      setNameNotice({ ok: true, text: "Nama berhasil disimpan." });
    } catch (err) {
      setNameNotice({ ok: false, text: (err as Error).message });
    } finally {
      setSavingName(false);
    }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    setPwNotice(null);

    // Pemeriksaan awal di browser; server tetap memvalidasi ulang
    const local: Errors = {};
    if (!pw.current_password) local.current_password = "Kata sandi saat ini wajib diisi.";
    if (pw.password.length < 8) local.password = "Kata sandi minimal 8 karakter.";
    else if (!/^(?=.*[A-Za-z])(?=.*\d).+$/.test(pw.password)) local.password = "Kata sandi harus mengandung huruf dan angka.";
    if (pw.password !== pw.password_confirmation) local.password_confirmation = "Konfirmasi kata sandi tidak sama.";
    setErrors(local);
    if (Object.keys(local).length) return;

    setSavingPw(true);
    try {
      await backendRequest("/auth/password", { method: "PUT", body: JSON.stringify(pw) });
      setPw(EMPTY);
      setPwNotice({ ok: true, text: "Kata sandi berhasil diganti. Perangkat lain perlu masuk kembali." });
    } catch (err) {
      if (err instanceof BackendError && Object.keys(err.fields).length) setErrors(err.fields);
      else setPwNotice({ ok: false, text: (err as Error).message });
    } finally {
      setSavingPw(false);
    }
  }

  const passwordField = (key: keyof typeof EMPTY, label: string, autoComplete: string) => (
    <div className="ac-field">
      <label htmlFor={`ac-${key}`}>{label}</label>
      <input id={`ac-${key}`} className="lw-input" type={show ? "text" : "password"} autoComplete={autoComplete} value={pw[key]} aria-invalid={!!errors[key]} onChange={(e) => setPw({ ...pw, [key]: e.target.value })} />
      {errors[key] && <small role="alert">{errors[key]}</small>}
    </div>
  );

  return (
    <section className="shell-page ac">
      <div className="lw-head">
        <div>
          <h1>Pengaturan Akun</h1>
          <p>Kelola informasi dan keamanan akun Anda.</p>
        </div>
      </div>

      <form className="lw-panel ac-box" onSubmit={saveName}>
        <h2>Informasi akun</h2>
        <div className="ac-field">
          <label htmlFor="ac-name">Nama lengkap</label>
          <input id="ac-name" className="lw-input" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="ac-field">
          <label htmlFor="ac-email">Email</label>
          <input id="ac-email" className="lw-input" value={me.email} readOnly aria-readonly="true" />
          <small>Email tidak dapat diubah.</small>
        </div>
        <div className="ac-field">
          <label htmlFor="ac-role">Peran</label>
          <input id="ac-role" className="lw-input" value={ROLE[me.role]} readOnly aria-readonly="true" />
        </div>
        <Message notice={nameNotice} />
        <div className="ac-actions">
          <button type="button" className="lw-btn ghost" disabled={!nameChanged || savingName} onClick={() => setName(me.name)}>Batal</button>
          <button className="lw-btn" disabled={!nameChanged || savingName || name.trim().length < 2}>{savingName ? "Menyimpan…" : "Simpan perubahan"}</button>
        </div>
      </form>

      <form className="lw-panel ac-box" onSubmit={savePassword} noValidate>
        <h2>Ganti kata sandi</h2>
        {passwordField("current_password", "Kata sandi saat ini", "current-password")}
        {passwordField("password", "Kata sandi baru", "new-password")}
        {passwordField("password_confirmation", "Ulangi kata sandi baru", "new-password")}
        <label className="ac-check">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Tampilkan kata sandi
        </label>
        <small>Minimal 8 karakter, berisi huruf dan angka.</small>
        <Message notice={pwNotice} />
        <div className="ac-actions">
          <button className="lw-btn" disabled={savingPw}>{savingPw ? "Menyimpan…" : "Ganti kata sandi"}</button>
        </div>
      </form>
    </section>
  );
}