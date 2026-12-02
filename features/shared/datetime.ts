const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** Pecah "2026-12-10" tanpa terpengaruh zona waktu perangkat. */
export function dateParts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];

  return { weekday, day: String(d), month: MONTHS[m - 1], year: String(y) };
}

export const formatTime = (time: string) => time.replace(":", ".");

export const formatRange = (start: string, end: string) => `${formatTime(start)} – ${formatTime(end)} WIB`;