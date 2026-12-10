import { Download, Filter, RotateCcw } from "lucide-react";
import type { Filters } from "../../../shared/market/types";
import DatePicker from "@/components/ui/DatePicker";

type Props = {
  draft: Filters;
  onChange: (next: Filters) => void;
  onApply: () => void;
  onReset: () => void;
  /** false bila rentang di form sama dengan yang sedang tampil, atau data sedang dimuat. */
  canApply: boolean;
  /** false bila sudah menampilkan semua data. */
  canReset: boolean;
  onExport: () => void;
  /** true selama file Excel sedang disiapkan. */
  exporting: boolean;
  exportError?: string;
};

const fieldLabel = "type-micro mb-1.5 block font-semibold uppercase tracking-[0.1em] text-muted";
const disabledStyle = "disabled:cursor-not-allowed disabled:opacity-50";

export default function FilterBar({
  draft,
  onChange,
  onApply,
  onReset,
  canApply,
  canReset,
  onExport,
  exporting,
  exportError,
}: Props) {
  return (
    <form
      className="grid gap-4 rounded-2xl bg-softgrey p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <div>
        <span className={fieldLabel}>Rentang Tanggal</span>
        <div className="grid gap-2 sm:max-w-md sm:grid-cols-2">
          <DatePicker
            ariaLabel="Tanggal mulai"
            placeholder="Tanggal mulai"
            value={draft.from}
            max={draft.to || undefined}
            onChange={(from) => onChange({ ...draft, from })}
          />
          <DatePicker
            ariaLabel="Tanggal akhir"
            placeholder="Tanggal akhir"
            align="right"
            value={draft.to}
            min={draft.from || undefined}
            onChange={(to) => onChange({ ...draft, to })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button
          type="submit"
          disabled={!canApply}
          title={canApply ? undefined : "Ubah rentang tanggal untuk menerapkan filter"}
          className={`col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition enabled:hover:bg-brand/90 sm:col-span-1 ${disabledStyle}`}
        >
          <Filter size={14} /> Terapkan
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={!canReset}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[13px] font-semibold text-ink transition enabled:hover:bg-white/70 ${disabledStyle}`}
        >
          <RotateCcw size={14} /> Reset
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={exporting}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[13px] font-semibold text-ink transition enabled:hover:bg-white/70 ${disabledStyle}`}
        >
          <Download size={14} /> {exporting ? "Menyiapkan…" : "Export Excel"}
        </button>
        {exportError && (
          <p role="alert" className="col-span-2 w-full text-[12px] font-medium text-red-600">
            {exportError}
          </p>
        )}
      </div>
    </form>
  );
}