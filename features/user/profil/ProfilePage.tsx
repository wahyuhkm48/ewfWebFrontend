"use client";

import { useEffect, useState } from "react";
import Select from "@/components/ui/Select";
import { UserApiError } from "../request";
import CompletenessCard from "./CompletenessCard";
import DocumentsCard from "./DocumentsCard";
import ExperienceEditor from "./ExperienceEditor";
import Field, { INPUT } from "./Field";
import { fetchProfile, saveProfile, toForm } from "./api";
import { EDUCATION_OPTIONS } from "./helpers";
import type { ProfileData, ProfileForm } from "./types";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: ProfileData };

const CARD = "rounded-2xl border border-slate-200 bg-white p-6";

export default function ProfilePage() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchProfile()
      .then((data) => !cancelled && setLoad({ status: "ready", data }))
      .catch((e: Error) => !cancelled && setLoad({ status: "error", message: e.message }));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <section>
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
          Profil & Dokumen
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Lengkapi data Anda sekali, lalu gunakan untuk melamar posisi mana pun.
        </p>
      </header>

      <div className="mt-6">
        {load.status === "loading" && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" role="status">
            <span className="sr-only">Memuat profil…</span>
            <div aria-hidden="true" className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div aria-hidden="true" className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        )}

        {load.status === "error" && (
          <div className={`${CARD} text-center`}>
            <p className="font-display text-base font-bold text-ink">Profil belum bisa dimuat</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{load.message}</p>
            <button
              type="button"
              onClick={() => {
                setLoad({ status: "loading" });
                setAttempt((n) => n + 1);
              }}
              className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              Coba lagi
            </button>
          </div>
        )}

        {load.status === "ready" && <Editor initial={load.data} />}
      </div>
    </section>
  );
}

function Editor({ initial }: Readonly<{ initial: ProfileData }>) {
  const [form, setForm] = useState<ProfileForm>(() => toForm(initial));
  const [docs, setDocs] = useState(initial.documents);
  const [completeness, setCompleteness] = useState(initial.completeness);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setNotice(null);
  };

  const bind = (key: keyof ProfileForm) => ({
    id: key,
    value: form[key] as string,
    "aria-invalid": !!errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value as never),
  });

  // Hanya memperbarui dokumen dan kelengkapan; isian yang belum disimpan tidak tersentuh
  async function refreshDocuments() {
    const d = await fetchProfile();
    setDocs(d.documents);
    setCompleteness(d.completeness);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const local: Record<string, string> = {};
    if (!form.name.trim()) local.name = "Nama wajib diisi.";
    form.experiences.forEach((x, i) => {
      if (x.start && x.end && x.end < x.start) {
        local[`experiences.${i}.end`] = "Bulan selesai tidak boleh sebelum bulan mulai.";
      }
    });

    if (Object.keys(local).length) {
      setErrors(local);
      setNotice({ ok: false, text: "Periksa kembali isian yang ditandai." });
      return;
    }

    setSaving(true);
    setErrors({});
    setNotice(null);

    try {
      const data = await saveProfile(form);
      setForm(toForm(data));
      setDocs(data.documents);
      setCompleteness(data.completeness);
      setNotice({ ok: true, text: "Profil berhasil disimpan." });
    } catch (err) {
      if (err instanceof UserApiError && Object.keys(err.fields).length) {
        setErrors(err.fields);
        setNotice({ ok: false, text: "Periksa kembali isian yang ditandai." });
      } else {
        setNotice({ ok: false, text: (err as Error).message });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="lg:order-last">
        <CompletenessCard c={completeness} />
      </div>

      <div className="min-w-0 space-y-6">
        <DocumentsCard docs={docs} onChanged={refreshDocuments} />

        <form onSubmit={onSubmit} noValidate className="space-y-6">
          <section className={CARD}>
            <h2 className="font-display text-base font-bold text-ink">Data Pribadi</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Nama lengkap" error={errors.name} className="sm:col-span-2">
                <input className={INPUT} maxLength={120} {...bind("name")} />
              </Field>

              <Field id="email" label="Email" hint="Email tidak dapat diubah di sini.">
                <input id="email" className={INPUT} value={initial.email} disabled readOnly />
              </Field>

              <Field id="phone" label="Nomor telepon" error={errors.phone}>
                <input className={INPUT} maxLength={30} placeholder="+62 812-3456-7890" {...bind("phone")} />
              </Field>

              <Field id="birth_date" label="Tanggal lahir (opsional)" error={errors.birth_date}>
                <input type="date" className={INPUT} {...bind("birth_date")} />
              </Field>

              <Field id="city" label="Kota domisili" error={errors.city}>
                <input className={INPUT} maxLength={100} placeholder="mis. Surabaya" {...bind("city")} />
              </Field>

              <Field id="address" label="Alamat (opsional)" error={errors.address} className="sm:col-span-2">
                <textarea className={`${INPUT} min-h-20 resize-y`} maxLength={500} {...bind("address")} />
              </Field>
            </div>
          </section>

          <section className={CARD}>
            <h2 className="font-display text-base font-bold text-ink">Pendidikan Terakhir</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="education_level" label="Jenjang" error={errors.education_level}>
                <div className="shell-ui">
                  <Select
                    id="education_level"
                    ariaLabel="Jenjang pendidikan"
                    value={form.education_level}
                    options={EDUCATION_OPTIONS}
                    onChange={(v) => set("education_level", v)}
                  />
                </div>
              </Field>

              <Field id="institution" label="Sekolah atau universitas" error={errors.institution}>
                <input className={INPUT} maxLength={150} {...bind("institution")} />
              </Field>

              <Field id="major" label="Jurusan (opsional)" error={errors.major}>
                <input className={INPUT} maxLength={150} {...bind("major")} />
              </Field>

              <Field id="graduation_year" label="Tahun lulus (opsional)" error={errors.graduation_year}>
                <input type="number" inputMode="numeric" className={INPUT} placeholder="mis. 2025" {...bind("graduation_year")} />
              </Field>
            </div>
          </section>

          <section className={CARD}>
            <h2 className="font-display text-base font-bold text-ink">Pengalaman</h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">Magang, pekerjaan, atau proyek yang pernah Anda jalani.</p>
            <ExperienceEditor
              items={form.experiences}
              errors={errors}
              onChange={(items) => set("experiences", items)}
            />
          </section>

          <section className={CARD}>
            <h2 className="font-display text-base font-bold text-ink">Tentang Anda</h2>
            <div className="mt-5 grid gap-4">
              <Field id="linkedin_url" label="Tautan LinkedIn (opsional)" error={errors.linkedin_url}>
                <input type="url" className={INPUT} maxLength={255} placeholder="https://www.linkedin.com/in/nama-anda" {...bind("linkedin_url")} />
              </Field>

              <Field id="about" label="Ringkasan diri (opsional)" error={errors.about}>
                <textarea className={`${INPUT} min-h-28 resize-y`} maxLength={1000} {...bind("about")} />
              </Field>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-4">
            {notice && (
              <p role="status" className={`text-sm font-medium ${notice.ok ? "text-green-700" : "text-red-600"}`}>
                {notice.text}
              </p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? "Menyimpan…" : "Simpan Profil"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}