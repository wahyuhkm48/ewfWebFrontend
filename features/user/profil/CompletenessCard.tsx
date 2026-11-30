import { Check, Circle } from "lucide-react";
import type { Completeness } from "./types";

export default function CompletenessCard({ c }: Readonly<{ c: Completeness }>) {
  const missing = c.items.filter((i) => i.required && !i.done);

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-base font-bold text-ink">Kelengkapan Profil</h2>
        <span className="font-display text-2xl font-extrabold text-brand">{c.percent}%</span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={c.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Kelengkapan profil"
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${c.percent}%` }} />
      </div>

      <ul className="mt-5 space-y-3">
        {c.items.map((i) => (
          <li key={i.key} className="flex items-start gap-2.5 text-sm">
            {i.done ? (
              <Check size={16} className="mt-0.5 shrink-0 text-green-600" aria-hidden="true" />
            ) : (
              <Circle size={16} className="mt-0.5 shrink-0 text-slate-300" aria-hidden="true" />
            )}
            <span className={i.done ? "text-slate-700" : "text-slate-500"}>
              {i.label}
              {i.required && !i.done && <span className="ml-1.5 text-[11px] font-semibold text-brand">wajib</span>}
            </span>
          </li>
        ))}
      </ul>

      <p
        className={`mt-5 rounded-xl px-3.5 py-3 text-[13px] leading-5 ${
          c.ready ? "bg-green-50 text-green-800" : "bg-slate-50 text-slate-600"
        }`}
      >
        {c.ready
          ? "Profil Anda sudah memenuhi syarat untuk melamar."
          : `Lengkapi ${missing.map((i) => i.label.toLowerCase()).join(", ")} untuk mulai melamar.`}
      </p>

      <p className="mt-3 text-xs text-slate-400">Dihitung dari data yang sudah disimpan.</p>
    </aside>
  );
}