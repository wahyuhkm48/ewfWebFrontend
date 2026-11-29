import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageRange } from "@/lib/pagination";

type Props = { page: number; last: number; onChange: (page: number) => void };

const base = "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-semibold transition";

export default function Pager({ page, last, onChange }: Readonly<Props>) {
  if (last <= 1) return null;

  return (
    <nav aria-label="Halaman lowongan" className="mt-8 flex items-center justify-center gap-1">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Halaman sebelumnya"
        className={`${base} text-slate-500 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent`}
      >
        <ChevronLeft size={17} />
      </button>

      {pageRange(page, last).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "bg-brand text-white" : "text-slate-600 hover:bg-white"}`}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= last}
        aria-label="Halaman berikutnya"
        className={`${base} text-slate-500 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent`}
      >
        <ChevronRight size={17} />
      </button>
    </nav>
  );
}