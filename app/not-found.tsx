import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-semibold">Halaman tidak ditemukan.</p>
        <Link href="/" className="mt-4 inline-block font-bold text-[#ec7013]">
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}