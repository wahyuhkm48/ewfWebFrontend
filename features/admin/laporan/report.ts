import type { Applicant, ApplicantStatus } from "../pelamar/types";
import type {
  DetailKey,
  Granularity,
  RecapKey,
  RecapRow,
  Sort,
  SortDir,
  StatusCounts,
  Summary,
  TrendBucket,
  TrendPoint,
} from "./types";

export const PAGE_SIZE = 10;

export const STATUS_ORDER: ApplicantStatus[] = ["baru", "screening", "interview", "diterima", "ditolak"];

const DAY = 86_400_000;
const COLLATOR = new Intl.Collator("id-ID", { sensitivity: "base", numeric: true });

// ---------- Tanggal (WIB, format YYYY-MM-DD) ----------

const dayMs = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const isoOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Tanggal hari ini menurut WIB, sama seperti yang dipakai backend. */
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now);
}

export function shiftDays(iso: string, days: number): string {
  return isoOf(dayMs(iso) + days * DAY);
}

export type Preset = { id: string; label: string; days: number | null };

export const PRESETS: Preset[] = [
  { id: "7", label: "7 hari", days: 7 },
  { id: "30", label: "30 hari", days: 30 },
  { id: "90", label: "90 hari", days: 90 },
  { id: "all", label: "Semua", days: null },
];

export function presetRange(preset: Preset, today = todayISO()): { from: string; to: string } {
  return preset.days === null ? { from: "", to: "" } : { from: shiftDays(today, -(preset.days - 1)), to: today };
}

export function activePreset(from: string, to: string, today = todayISO()): string | null {
  return PRESETS.find((p) => {
    const r = presetRange(p, today);
    return r.from === from && r.to === to;
  })?.id ?? null;
}

// ---------- Agregasi ----------

export const emptyCounts = (): StatusCounts => ({ baru: 0, screening: 0, interview: 0, diterima: 0, ditolak: 0 });

export function summarize(rows: Applicant[]): Summary {
  const counts = emptyCounts();
  let manual = 0;

  for (const r of rows) {
    counts[r.status] += 1;
    if (r.source === "manual") manual += 1;
  }

  return {
    total: rows.length,
    inProcess: counts.baru + counts.screening + counts.interview,
    accepted: counts.diterima,
    rejected: counts.ditolak,
    fromUser: rows.length - manual,
    manual,
    counts,
  };
}

export const percent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

export function buildRecap(rows: Applicant[]): RecapRow[] {
  const map = new Map<number, RecapRow>();

  for (const r of rows) {
    const id = r.job?.id ?? 0;
    let row = map.get(id);

    if (!row) {
      row = { id, title: r.job?.title ?? "Tanpa posisi", type: r.job?.type ?? null, total: 0, counts: emptyCounts(), rate: 0 };
      map.set(id, row);
    }

    row.total += 1;
    row.counts[r.status] += 1;
  }

  return [...map.values()].map((row) => ({ ...row, rate: percent(row.counts.diterima, row.total) }));
}

// ---------- Tren per periode ----------

const fmtShort = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", timeZone: "UTC" });
const fmtLong = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const fmtMonthShort = new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit", timeZone: "UTC" });
const fmtMonthLong = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });

export function pickGranularity(startMs: number, endMs: number): Granularity {
  const span = Math.round((endMs - startMs) / DAY) + 1;
  return span <= 45 ? "day" : span <= 210 ? "week" : "month";
}

function bucketStart(ms: number, g: Granularity): number {
  if (g === "day") return ms;

  const d = new Date(ms);
  if (g === "month") return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);

  return ms - ((d.getUTCDay() + 6) % 7) * DAY; // minggu mulai hari Senin
}

function nextBucket(ms: number, g: Granularity): number {
  if (g === "day") return ms + DAY;
  if (g === "week") return ms + 7 * DAY;

  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

/**
 * Mengelompokkan titik harian ke hari/minggu/bulan (otomatis menurut panjang periode), termasuk periode kosong.
 * Dipakai untuk tren dari server maupun dari baris pelamar di browser.
 */
export function bucketTrend(
  points: TrendPoint[],
  from: string,
  to: string,
): { granularity: Granularity; buckets: TrendBucket[] } {
  // Sama seperti sebelumnya: tanpa pelamar sama sekali, grafik menampilkan keadaan kosong
  if (!points.some((p) => p.count > 0)) return { granularity: "day", buckets: [] };

  const dates = points.map((p) => p.date.slice(0, 10));
  const startISO = from || dates.reduce((a, b) => (a < b ? a : b));
  const endISO = to || dates.reduce((a, b) => (a > b ? a : b));
  const start = dayMs(startISO);
  const end = dayMs(endISO);

  if (end < start) return { granularity: "day", buckets: [] };

  const g = pickGranularity(start, end);
  const counts = new Map<number, number>();

  for (const p of points) {
    const k = bucketStart(dayMs(p.date.slice(0, 10)), g);
    counts.set(k, (counts.get(k) ?? 0) + p.count);
  }

  const buckets: TrendBucket[] = [];

  for (let t = bucketStart(start, g); t <= end; t = nextBucket(t, g)) {
    const count = counts.get(t) ?? 0;
    const key = isoOf(t);

    if (g === "day") {
      buckets.push({ key, label: fmtShort.format(t), title: fmtLong.format(t), count });
    } else if (g === "week") {
      buckets.push({
        key,
        label: fmtShort.format(t),
        title: `${fmtShort.format(t)} – ${fmtLong.format(t + 6 * DAY)}`,
        count,
      });
    } else {
      buckets.push({ key, label: fmtMonthShort.format(t), title: fmtMonthLong.format(t), count });
    }
  }

  return { granularity: g, buckets };
}

/** Tren dari baris pelamar di browser (dipakai saat pencarian aktif). */
export function buildTrend(rows: Applicant[], from: string, to: string) {
  return bucketTrend(
    rows.map((r) => ({ date: r.applied_at.slice(0, 10), count: 1 })),
    from,
    to,
  );
}

export const GRANULARITY_LABEL: Record<Granularity, string> = { day: "hari", week: "minggu", month: "bulan" };

// ---------- Pencarian & urutan ----------

export function matchesSearch(a: Applicant, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  return a.name.toLowerCase().includes(needle) || a.email.toLowerCase().includes(needle);
}

const STATUS_RANK: Record<ApplicantStatus, number> = { baru: 0, screening: 1, interview: 2, diterima: 3, ditolak: 4 };

const DETAIL_COMPARE: Record<DetailKey, (a: Applicant, b: Applicant) => number> = {
  name: (a, b) => COLLATOR.compare(a.name, b.name),
  job: (a, b) => COLLATOR.compare(a.job?.title ?? "", b.job?.title ?? ""),
  type: (a, b) => COLLATOR.compare(a.job?.type ?? "", b.job?.type ?? ""),
  source: (a, b) => COLLATOR.compare(a.source, b.source),
  date: (a, b) => (a.applied_at < b.applied_at ? -1 : a.applied_at > b.applied_at ? 1 : 0),
  status: (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status],
};

export function sortApplicants(rows: Applicant[], sort: Sort<DetailKey>): Applicant[] {
  const sign = sort.dir === "asc" ? 1 : -1;
  const cmp = DETAIL_COMPARE[sort.key];

  // Seri diurutkan berdasarkan yang terbaru (id terbesar) supaya hasil stabil
  return [...rows].sort((a, b) => sign * cmp(a, b) || b.id - a.id);
}

const RECAP_VALUE: Record<Exclude<RecapKey, "title">, (r: RecapRow) => number> = {
  total: (r) => r.total,
  baru: (r) => r.counts.baru,
  screening: (r) => r.counts.screening,
  interview: (r) => r.counts.interview,
  diterima: (r) => r.counts.diterima,
  ditolak: (r) => r.counts.ditolak,
  rate: (r) => r.rate,
};

export function sortRecap(rows: RecapRow[], sort: Sort<RecapKey>): RecapRow[] {
  const sign = sort.dir === "asc" ? 1 : -1;

  return [...rows].sort((a, b) => {
    const diff =
      sort.key === "title" ? COLLATOR.compare(a.title, b.title) : RECAP_VALUE[sort.key](a) - RECAP_VALUE[sort.key](b);

    return sign * diff || COLLATOR.compare(a.title, b.title);
  });
}

/** Klik kolom yang sama membalik arah; kolom baru mulai dari arah awalnya. */
export function toggleSort<K extends string>(prev: Sort<K>, key: K, firstDir: SortDir): Sort<K> {
  if (prev.key !== key) return { key, dir: firstDir };
  return { key, dir: prev.dir === "asc" ? "desc" : "asc" };
}

export const DETAIL_FIRST_DIR: Record<DetailKey, SortDir> = {
  name: "asc",
  job: "asc",
  type: "asc",
  source: "asc",
  date: "desc",
  status: "asc",
};

export const RECAP_FIRST_DIR: Record<RecapKey, SortDir> = {
  title: "asc",
  total: "desc",
  baru: "desc",
  screening: "desc",
  interview: "desc",
  diterima: "desc",
  ditolak: "desc",
  rate: "desc",
};

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  const last = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), last);
  const from = items.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(items.length, current * size);

  return { items: items.slice((current - 1) * size, current * size), current, last, from, to, total: items.length };
}