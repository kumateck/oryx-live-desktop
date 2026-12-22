import { formatCount } from "@/shared/packing/packs";
import type { ReportCell, ReportColumnGroup, ReportSheet } from "./report-data";
import { showReportCell } from "./report-quantity";

const money = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const shown = (cell: ReportCell | undefined, amount = false) => typeof cell === "number" ? amount ? money.format(cell) : cell === 0 ? "–" : formatCount(cell) : showReportCell(cell);

/** A sheet whose columns sit under shared headings, with section titles between the rows. The same table is shown and printed. */
export function GroupedReportTable({ sheet, groups }: { sheet: ReportSheet; groups: readonly ReportColumnGroup[] }) {
  const labels = groups.flatMap((group) => group.labels.map((label, index) => ({ label, starts: index === 0 && group.label !== "" })));
  const numeric = sheet.columns.map((_, column) => sheet.rows.some((row) => !row.heading && typeof row.cells[column] === "number"));
  const edge = (starts: boolean | undefined) => starts ? " border-l-2" : "";
  return <table aria-label={sheet.name} className="w-full border-collapse border text-xs">
    <thead className="bg-muted">
      {groups.some((group) => group.label) ? <tr>{groups.map((group, index) => group.label ? <th key={index} scope="colgroup" colSpan={group.labels.length} className="border border-l-2 px-2 py-1 text-center font-semibold">{group.label}</th>
        : <td key={index} colSpan={group.labels.length} />)}</tr> : null}
      <tr>{labels.map(({ label, starts }, column) => <th key={column} scope="col" className={`border px-2 py-1 font-medium ${numeric[column] ? "text-right" : "text-left"}${edge(starts)}`}>{label}</th>)}</tr>
    </thead>
    <tbody>{sheet.rows.length === 0 ? <tr><td colSpan={labels.length} className="px-2 py-6 text-center text-muted-foreground">No matching records</td></tr>
      : sheet.rows.map((row) => row.heading ? <tr key={row.id}><td colSpan={labels.length} className={row.heading === "section" ? "border bg-muted/60 px-2 py-1.5 text-center font-semibold" : "border px-2 py-1"}>{shown(row.cells[0])}</td></tr>
        : <tr key={row.id} className={row.total ? "bg-muted/60 font-semibold" : undefined}>{labels.map(({ starts }, column) => <td key={column} className={`border px-2 py-1 ${numeric[column] ? "whitespace-nowrap text-right tabular-nums" : "break-words"}${edge(starts)}`}>{shown(row.cells[column], sheet.moneyColumns?.includes(column))}</td>)}</tr>)}</tbody>
  </table>;
}
