import HistoryPagination from "@/features/shared/components/HistoryPagination";
import { formatNumber } from "@/lib/format";

type Props = {
  from: number;
  to: number;
  total: number;
  current: number;
  last: number;
  noun: string;
  onPage: (page: number) => void;
};

export default function TableFooter({ from, to, total, current, last, noun, onPage }: Readonly<Props>) {
  if (total === 0) return null;

  return (
    <div className="pl-pager lw-ui">
      <span>
        Menampilkan {from}–{to} dari {formatNumber(total, 0)} {noun}
      </span>
      {last > 1 && <HistoryPagination current={current} last={last} onChange={onPage} label="Halaman laporan" />}
    </div>
  );
}