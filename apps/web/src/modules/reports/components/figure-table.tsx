import { useMemo } from "react";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import type { ReportRow, ReportSheet } from "@/shared/reports/report-data";
import { compareReportCells, isReportQuantity, showReportCell } from "@/shared/reports/report-quantity";

const column = dataTableColumns<ReportRow>();
const numeric = (sheet: ReportSheet, index: number) => sheet.rows.some((row) => { const cell = row.cells[index]; return typeof cell === "number" || (cell !== undefined && isReportQuantity(cell)); });

/** A sheet on the screen with its figures stacked as on paper. Sorting uses the first figure of a column. */
export function FigureTable({ sheet, empty, pageSize = 20 }: { sheet: ReportSheet; empty: string; pageSize?: number }) {
  const columns = useMemo(() => (sheet.printColumns ?? []).map((stack, index) => {
    const first = stack.fields[0]?.column ?? 0, right = numeric(sheet, first), words = stack.label === "Remarks";
    return column.accessor((row) => showReportCell(row.cells[first]), {
      id: String(index), size: index === 0 ? 180 : words ? 200 : 100, header: () => <span className={right ? "block text-right" : undefined}>{stack.label}</span>,
      sortFn: (a, b) => compareReportCells(a.original.cells[first], b.original.cells[first]),
      cell: ({ row: { original: row } }) => <div className={right ? "text-right tabular-nums" : "min-w-0 whitespace-pre-line break-words"}>{stack.fields.map((field, position) => {
        const cell = row.cells[field.column];
        // An empty line under a figure says nothing on the screen.
        return cell == null && position > 0 ? null : <div key={field.column} className={position > 0 ? "text-muted-foreground" : index === 0 ? "font-medium" : undefined}>{field.label ? `${field.label}: ` : ""}{showReportCell(cell)}</div>;
      })}</div>,
    });
  }), [sheet]);
  return <ClientDataTable label={sheet.name} columns={columns} rows={sheet.rows} getRowId={(row) => row.id} initialPageSize={pageSize} maxHeight="34rem" emptyTitle={empty} />;
}
