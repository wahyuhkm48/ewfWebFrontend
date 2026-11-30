export type DocumentType = "cv" | "portofolio" | "ijazah" | "sertifikat";

export const DOCUMENT_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: "cv", label: "CV" },
  { value: "portofolio", label: "Portofolio" },
  { value: "ijazah", label: "Ijazah / Transkrip" },
  { value: "sertifikat", label: "Sertifikat" },
];

export const DOCUMENT_LABEL = Object.fromEntries(
  DOCUMENT_OPTIONS.map((o) => [o.value, o.label]),
) as Record<DocumentType, string>;