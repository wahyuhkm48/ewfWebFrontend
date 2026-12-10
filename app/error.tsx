"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-semibold">Terjadi kesalahan saat memuat halaman.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded-full bg-[#ec7013] px-5 py-2.5 text-sm font-bold text-white"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}