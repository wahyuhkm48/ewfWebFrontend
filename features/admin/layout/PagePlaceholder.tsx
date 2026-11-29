type Props = {
  title: string;
  description: string;
};

/** Kerangka sementara untuk halaman admin yang belum dibuat. */
export default function PagePlaceholder({ title, description }: Props) {
  return (
    <section className="shell-page">
      <p className="shell-eyebrow">Admin</p>
      <h1>{title}</h1>
      <p className="shell-lead">{description}</p>
      <div className="shell-empty">Konten halaman ini akan dibuat pada langkah berikutnya.</div>
    </section>
  );
}