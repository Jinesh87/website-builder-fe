import type { ReactNode } from "react";

type Props = {
  columns: string[];
  /** Indexes of the columns with figures, lined up on the right. */
  numbers?: number[];
  rows: { key: string; cells: ReactNode[] }[];
  empty?: string;
};

/** A plain table of the project report. Wide ones scroll sideways on small screens. */
export default function ReportTable({ columns, numbers = [], rows, empty }: Props) {
  if (!rows.length) return <p className="px-5 py-6 text-sm text-ink-muted">{empty ?? "Nothing here."}</p>;
  const side = (index: number) => (numbers.includes(index) ? "text-right tabular-nums whitespace-nowrap" : "text-left");
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-line bg-canvas/60 text-xs text-ink-muted">
          <tr>
            {columns.map((column, index) => (
              <th key={column} className={`px-3 py-2.5 font-medium whitespace-nowrap first:pl-5 last:pr-5 ${side(index)}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.key}>
              {row.cells.map((cell, index) => (
                <td key={index} className={`px-3 py-2.5 align-top text-ink first:pl-5 last:pr-5 ${side(index)}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
