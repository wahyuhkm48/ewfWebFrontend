import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { USER_BASE } from "@/lib/routes";
import { TONE_STYLE, deadlineInfo } from "./helpers";
import TypeTag from "./TypeTag";
import type { Job } from "./types";

export default function JobCard({
  job,
  index = 0,
  applied = false,
}: Readonly<{ job: Job; index?: number; applied?: boolean }>) {
  const info = deadlineInfo(job);

  return (
    <Link
      href={`${USER_BASE}/lowongan/${job.id}`}
      style={{ "--i": index } as CSSProperties}
      className="shell-rise group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="flex items-center gap-2.5">
        <TypeTag type={job.type} />
        {job.is_new && <span className="text-xs font-semibold text-brand">Baru</span>}
        {applied && <span className="text-xs font-semibold text-green-700">Sudah dilamar</span>}
      </div>

      <h3 className="mt-3.5 font-display text-[1.05rem] font-bold leading-snug text-ink transition group-hover:text-brand">
        {job.title}
      </h3>

      {job.location && (
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin size={14} className="shrink-0" />
          {job.location}
        </p>
      )}

      {job.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className={`text-xs font-medium ${TONE_STYLE[info.tone]}`}>{info.text}</span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink transition group-hover:text-brand">
            {applied ? "Lihat detail" : "Lihat & lamar"}
            <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}