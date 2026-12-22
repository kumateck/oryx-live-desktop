import { PrintHeader, PrintSignatures, PrintTable } from "@/shared/print/print-sheet";
import { GroupedReportTable } from "./grouped-report-table";
import type { ReportBook, ReportCell, ReportSheet } from "./report-data";
import { showReportCell } from "./report-quantity";
export { showReportCell };
/** A grouped sheet with more rows than this does not fit one page, so it starts where it is and runs on. */
const longSheet = 30;
/** Wide data is split into readable column groups, carrying the row reference through every group. */
export function ReportPrint({ book }: { book: ReportBook }) {
  return <><PrintHeader title={book.title} aside={<p>Generated {new Date(book.generatedAt).toLocaleString()}</p>} />
    <p>{book.filters.map((filter) => `${filter.label}: ${filter.value}`).join(" · ")}</p>
    {book.warnings.map((warning) => <p key={warning}>{warning}</p>)}
    {book.sheets.flatMap((sheet) => {
      if (sheet.columnGroups) return <section key={sheet.id ?? sheet.name} className={sheet.rows.length > longSheet ? "mt-4" : "mt-4 break-inside-avoid"}><h2 className="mb-1 font-semibold">{sheet.name}</h2><GroupedReportTable sheet={sheet} groups={sheet.columnGroups} /></section>;
      if (sheet.printColumns) return <CompactReportPrint key={sheet.id ?? sheet.name} sheet={sheet} columns={sheet.printColumns} />;
      return Array.from({ length: Math.max(1, Math.ceil(sheet.columns.length / 6)) }, (_, group) => {
      const first = group * 6; const columns = sheet.columns.slice(first, first + 6);
      return <section key={`${sheet.name}:${group}`} className="mt-4"><h2 className="font-semibold">{sheet.name}{sheet.columns.length > 6 ? ` · Fields ${first + 1}–${first + columns.length}` : ""}</h2>
        <PrintTable rows={sheet.rows} rowKey={(row) => row.id} empty="No matching records" columns={[
          { id: "reference", header: "Row", cell: (row) => Number(row.id) + 1, width: "5%" },
          ...columns.map((header, index) => ({ id: String(first + index), header, cell: (row: typeof sheet.rows[number]) => showReportCell(row.cells[first + index]) })),
        ]} />
      </section>;
    }); })}</>;
}

/** Stack related values for compact paper layouts; spreadsheet columns remain independent. */
function CompactReportPrint({ sheet, columns }: { sheet: ReportSheet; columns: NonNullable<ReportSheet["printColumns"]> }) {
  return <section className="mt-4">{!sheet.printLayout ? <h2 className="font-semibold">{sheet.name}</h2> : null}
    <PrintTable rows={sheet.rows} rowKey={(row) => row.id} empty="No matching records" rowHeightMm={sheet.printLayout?.rowHeightMm} repeatedTitle={sheet.printLayout ? sheet.name : undefined} columns={columns.map((column, index) => ({
      id: String(index), header: column.label, ...(column.width ? { width: column.width } : {}),
      cell: (row: ReportSheet["rows"][number]) => column.fields.map((field) => <div key={field.column} className="whitespace-pre-line">
        {field.label ? `${field.label}: ` : ""}{showReportCell(row.cells[field.column])}
      </div>),
    }))} />
    {sheet.printLayout?.signatures?.length ? <PrintSignatures roles={sheet.printLayout.signatures} /> : null}
  </section>;
}
