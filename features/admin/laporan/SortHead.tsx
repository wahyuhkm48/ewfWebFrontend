import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { Sort } from "./types";

type Props<K extends string> = {
  label: string;
  sortKey: K;
  sort: Sort<K>;
  onSort: (key: K) => void;
  align?: "left" | "center" | "right";
  className?: string;
};

/** Header kolom yang bisa diklik untuk mengurutkan (dengan aria-sort untuk pembaca layar). */
export default function SortHead<K extends string>({
  label,
  sortKey,
  sort,
  onSort,
  align = "left",
  className,
}: Readonly<Props<K>>) {
  const active = sort.key === sortKey;
  const Icon = !active ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <th
      className={className}
      data-align={align}
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button type="button" className="rp-sort" data-active={active} onClick={() => onSort(sortKey)}>
        {label}
        <Icon size={13} aria-hidden="true" />
      </button>
    </th>
  );
}