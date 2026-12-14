import type { FieldValues } from "react-hook-form";
import { validateInWorker } from "@/shared/attachments/validation-client";
import { InputTypes } from "@/shared/forms/input-types";
import { worksheetName } from "@/shared/reports/worksheet-name";
import { mostRows, type ImportColumn, type TableRow } from "./row-import";

export const largestWorkbook = 5 * 1024 * 1024;
const sheetFor = (title: string) => worksheetName(title, new Set());

/** Reads the sheet named after the list, or the first one, as words. */
export async function readWorkbook(bytes: ArrayBuffer, title: string): Promise<TableRow[]> {
  const { default: Excel } = await import("exceljs"), workbook = new Excel.Workbook();
  await workbook.xlsx.load(bytes);
  const sheet = workbook.worksheets.find((item) => item.name.trim().toLowerCase() === sheetFor(title).toLowerCase()) ?? workbook.worksheets[0];
  if (!sheet || sheet.rowCount === 0) throw new Error("The workbook is empty.");
  if (sheet.actualRowCount > mostRows + 1 || sheet.columnCount > 60) throw new Error(`Import at most ${mostRows} lines at a time, with at most 60 columns.`);
  const rows: TableRow[] = [];
  sheet.eachRow((row, at) => {
    rows.push({ at, cells: Array.from({ length: sheet.columnCount }, (_, index) => {
      const cell = row.getCell(index + 1);
      if (cell.formula) throw new Error(`Cell ${cell.address} holds a formula. Paste its value instead.`);
      return (typeof cell.value === "number" ? String(cell.value) : cell.text).trim();
    }) });
  });
  return rows;
}

export async function readWorkbookFile(file: File, title: string, signal: AbortSignal): Promise<TableRow[]> {
  if (!/\.xlsx$/i.test(file.name) || !file.size || file.size > largestWorkbook) throw new Error("Choose an Excel workbook (.xlsx) of at most 5 MB.");
  return readWorkbook(await validateInWorker(await file.arrayBuffer(), "xlsx", signal), title);
}

function advice<TValues extends FieldValues>({ field }: ImportColumn<TValues>): string {
  switch (field.type) {
    case InputTypes.CHECKBOX: return `Yes or No. ${field.label}.`;
    case InputTypes.NUMBER: return ["A number, without a unit", field.description].filter(Boolean).join(". ");
    case InputTypes.SELECT: return field.options.length === 0 ? "Nothing to choose from yet. Add those lines to the document first." : `${field.mode === "single" ? "One of" : "One or more, separated by ;"}: ${field.options.map((option) => option.label).join(field.mode === "single" ? ", " : "; ")}`;
    default: return field.description ?? field.label;
  }
}

/** An empty sheet with the list's headings, and a second sheet that says what each column takes. */
export async function templateBytes<TValues extends FieldValues>(title: string, columns: readonly ImportColumn<TValues>[]): Promise<ArrayBuffer> {
  const { default: Excel } = await import("exceljs"), workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet(sheetFor(title), { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = columns.map(({ heading, field }) => ({ header: heading, width: field.type === InputTypes.TEXTAREA ? 44 : Math.max(16, heading.length + 4) }));
  const help = workbook.addWorksheet("How to fill it in");
  help.columns = [{ header: "Column", width: 30 }, { header: "Needed", width: 12 }, { header: "What to write", width: 90 }];
  for (const column of columns) help.addRow([column.heading, column.needed ? "Yes" : "No", advice(column)]);
  for (const page of [sheet, help]) { page.getRow(1).font = { bold: true }; page.eachRow((row) => { row.alignment = { vertical: "top", wrapText: true }; }); }
  return new Uint8Array(await workbook.xlsx.writeBuffer()).slice().buffer;
}

export async function downloadTemplate<TValues extends FieldValues>(title: string, columns: readonly ImportColumn<TValues>[]): Promise<void> {
  const url = URL.createObjectURL(new Blob([await templateBytes(title, columns)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url; link.download = `${title}.xlsx`;
  document.body.append(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
