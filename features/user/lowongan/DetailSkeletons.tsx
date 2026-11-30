import Skel from "../ui/Skel";

const LINES = ["w-full", "w-11/12", "w-10/12", "w-full", "w-3/5"];

export function JobDetailSkeleton() {
  return (
    <section role="status">
      <span className="sr-only">Memuat lowongan…</span>

      <div aria-hidden="true" className="animate-pulse">
        <Skel className="h-4 w-32" />

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <Skel className="h-5 w-16 rounded-md" />
            <Skel className="mt-5 h-8 w-3/4" />
            <Skel className="mt-3.5 h-4 w-40" />
            <div className="my-6 border-t border-slate-100" />
            <Skel className="h-5 w-44" />
            <div className="mt-4 space-y-3">
              {LINES.map((w, i) => (
                <Skel key={i} className={`h-4 ${w}`} />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Skel className="h-5 w-24" />
            <div className="mt-4 space-y-4">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <Skel className="h-4 w-20" />
                  <Skel className="h-4 w-28" />
                </div>
              ))}
            </div>
            <Skel className="mt-5 h-4 w-32" />
            <Skel className="mt-5 h-11 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ApplyPanelSkeleton() {
  return (
    <div className="mt-5" role="status">
      <span className="sr-only">Memeriksa persyaratan…</span>

      <div aria-hidden="true" className="animate-pulse">
        <Skel className="h-4 w-28" />
        <div className="mt-3.5 space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <Skel className="h-4 w-4 shrink-0 rounded-full" />
              <Skel className="h-4 w-3/4" />
            </div>
          ))}
        </div>
        <Skel className="mt-5 h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}