import { Plus, Trash2 } from "lucide-react";
import Field, { INPUT } from "./Field";
import type { Experience } from "./types";

const EMPTY: Experience = { company: "", position: "", start: "", end: "", description: "" };
const MAX = 10;

type Props = {
  items: Experience[];
  errors: Record<string, string>;
  onChange: (items: Experience[]) => void;
};

export default function ExperienceEditor({ items, errors, onChange }: Readonly<Props>) {
  const update = (i: number, patch: Partial<Experience>) =>
    onChange(items.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));

  const err = (i: number, field: string) => errors[`experiences.${i}.${field}`];

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="text-sm text-slate-500">
          Belum ada pengalaman. Tambahkan magang, pekerjaan, atau proyek yang relevan.
        </p>
      )}

      {items.map((x, i) => (
        <div key={i} className="rounded-xl border border-slate-200 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={`exp-position-${i}`} label="Posisi" error={err(i, "position")}>
              <input
                id={`exp-position-${i}`}
                className={INPUT}
                value={x.position}
                maxLength={120}
                aria-invalid={!!err(i, "position")}
                onChange={(e) => update(i, { position: e.target.value })}
              />
            </Field>

            <Field id={`exp-company-${i}`} label="Perusahaan atau instansi" error={err(i, "company")}>
              <input
                id={`exp-company-${i}`}
                className={INPUT}
                value={x.company}
                maxLength={120}
                aria-invalid={!!err(i, "company")}
                onChange={(e) => update(i, { company: e.target.value })}
              />
            </Field>

            <Field id={`exp-start-${i}`} label="Mulai" error={err(i, "start")}>
              <input
                id={`exp-start-${i}`}
                type="month"
                className={INPUT}
                value={x.start}
                placeholder="YYYY-MM"
                aria-invalid={!!err(i, "start")}
                onChange={(e) => update(i, { start: e.target.value })}
              />
            </Field>

            <Field
              id={`exp-end-${i}`}
              label="Selesai"
              hint="Kosongkan bila masih berjalan."
              error={err(i, "end")}
            >
              <input
                id={`exp-end-${i}`}
                type="month"
                className={INPUT}
                value={x.end}
                placeholder="YYYY-MM"
                aria-invalid={!!err(i, "end")}
                onChange={(e) => update(i, { end: e.target.value })}
              />
            </Field>

            <Field id={`exp-desc-${i}`} label="Deskripsi singkat (opsional)" className="sm:col-span-2">
              <textarea
                id={`exp-desc-${i}`}
                className={`${INPUT} min-h-20 resize-y`}
                value={x.description}
                maxLength={600}
                onChange={(e) => update(i, { description: e.target.value })}
              />
            </Field>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
            >
              <Trash2 size={14} /> Hapus
            </button>
          </div>
        </div>
      ))}

      {items.length < MAX && (
        <button
          type="button"
          onClick={() => onChange([...items, EMPTY])}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
        >
          <Plus size={16} /> Tambah pengalaman
        </button>
      )}
    </div>
  );
}