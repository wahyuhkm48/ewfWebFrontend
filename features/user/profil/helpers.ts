export const MAX_FILE_MB = 4;

export const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

export const EDUCATION_OPTIONS = [
  { value: "", label: "Pilih jenjang" },
  { value: "sma", label: "SMA / SMK" },
  { value: "d3", label: "D3" },
  { value: "s1", label: "S1" },
  { value: "s2", label: "S2" },
  { value: "s3", label: "S3" },
];

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}