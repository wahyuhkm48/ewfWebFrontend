import { TYPE_LABEL, TYPE_STYLE } from "./helpers";
import type { JobType } from "./types";

export default function TypeTag({ type }: Readonly<{ type: JobType }>) {
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${TYPE_STYLE[type]}`}>
      {TYPE_LABEL[type]}
    </span>
  );
}