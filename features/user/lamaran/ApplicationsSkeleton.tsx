import Skel from "../ui/Skel";

export default function ApplicationsSkeleton() {
  return (
    <div className="space-y-4" role="status">
      <span className="sr-only">Memuat lamaran…</span>

      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden="true"
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Skel className="h-5 w-16 rounded-md" />
              <Skel className="mt-3.5 h-5 w-2/3" />
              <Skel className="mt-2.5 h-4 w-1/2" />
            </div>
            <Skel className="h-7 w-24 rounded-full" />
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }, (_, s) => (
              <div key={s}>
                <Skel className="h-1.5 rounded-full" />
                <Skel className="mt-2 h-3 w-12" />
              </div>
            ))}
          </div>

          <Skel className="mt-4 h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}