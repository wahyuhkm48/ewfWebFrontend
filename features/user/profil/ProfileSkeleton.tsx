import Skel from "../ui/Skel";

const CARD = "rounded-2xl border border-slate-200 bg-white p-6";

function FieldSkel({ wide = false }: Readonly<{ wide?: boolean }>) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <Skel className="h-3.5 w-28" />
      <Skel className="mt-2 h-10 w-full rounded-xl" />
    </div>
  );
}

export default function ProfileSkeleton() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" role="status">
      <span className="sr-only">Memuat profil…</span>

      {/* Kartu kelengkapan */}
      <div aria-hidden="true" className="animate-pulse lg:order-last">
        <div className={CARD}>
          <div className="flex items-baseline justify-between">
            <Skel className="h-5 w-40" />
            <Skel className="h-7 w-12" />
          </div>
          <Skel className="mt-4 h-2 w-full rounded-full" />
          <div className="mt-6 space-y-3.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Skel key={i} className="h-4 w-4/5" />
            ))}
          </div>
          <Skel className="mt-6 h-14 w-full rounded-xl" />
        </div>
      </div>

      <div aria-hidden="true" className="min-w-0 animate-pulse space-y-6">
        {/* Dokumen */}
        <div className={CARD}>
          <Skel className="h-5 w-24" />
          <Skel className="mt-2.5 h-4 w-3/4" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
                <Skel className="h-10 w-10 shrink-0 rounded-lg" />
                <div className="flex-1">
                  <Skel className="h-4 w-24" />
                  <Skel className="mt-2 h-3 w-48 max-w-full" />
                </div>
                <Skel className="h-8 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Data pribadi */}
        <div className={CARD}>
          <Skel className="h-5 w-32" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <FieldSkel wide />
            <FieldSkel />
            <FieldSkel />
            <FieldSkel />
            <FieldSkel />
          </div>
        </div>

        {/* Pendidikan */}
        <div className={CARD}>
          <Skel className="h-5 w-44" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <FieldSkel />
            <FieldSkel />
            <FieldSkel />
            <FieldSkel />
          </div>
        </div>
      </div>
    </div>
  );
}