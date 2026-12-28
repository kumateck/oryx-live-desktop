import { reportDate, reportQuantity, type ReportCell, type ReportPrintColumn, type ReportSheet } from "@/shared/reports/report-data";
import type { ProductionBatch, ProductionReportData } from "../schemas/production-report";

/** A figure that is not known. It is never shown as zero, and a remark beside it says why. */
export const missing = "N/A";
const number = (value: number, digits = 2) => value.toLocaleString("en-GB", { maximumFractionDigits: digits });
export const counted = (count: number, one: string, many = `${one}s`) => `${number(count)} ${count === 1 ? one : many}`;
export const batchCount = (count: number) => counted(count, "batch", "batches");
export const percentText = (value: number | null) => value === null ? missing : `${number(value)}%`;
export const amountCell = (value: number | null, unit: string | null): ReportCell => reportQuantity(value, unit) ?? missing;
export const percentCell = (value: number | null): ReportCell => value ?? missing;
/** Hours keep one decimal: a step is started and ended by hand. */
export const hoursCell = (value: number | null): ReportCell => value === null ? missing : reportQuantity(Math.round(value * 10) / 10, "h") ?? missing;
export const hoursText = (value: number | null) => value === null ? missing : value < 48 ? `${number(value, 1)} h` : `${number(value / 24, 1)} days`;
export const dayText = (value: string | null) => reportDate(value);
export const daysShown = (report: ProductionReportData) => `${dayText(report.from)} to ${dayText(report.to)}`;
export const remarks = (lines: readonly (string | null | false)[]): string | null => lines.filter(Boolean).join("\n") || null;
export const is = (count: number) => count === 1 ? "is" : "are";
export const has = (count: number) => count === 1 ? "has" : "have";

/** One figure of a table. In the spreadsheet it has its own column; on the screen and on paper figures with the same `under` are stacked in one. */
export interface Figure<T> { label: string; read: (row: T) => ReportCell; under?: string; named?: string; /** Only in the spreadsheet. */ sheetOnly?: true }

export function figureSheet<T>(name: string, figures: readonly Figure<T>[], rows: readonly T[]): ReportSheet {
  const stacked = new Map<string, { column: number; label?: string }[]>();
  figures.forEach((figure, column) => {
    if (figure.sheetOnly) return;
    const under = figure.under ?? figure.label;
    stacked.set(under, [...stacked.get(under) ?? [], { column, ...(figure.named ? { label: figure.named } : {}) }]);
  });
  const printColumns: ReportPrintColumn[] = [...stacked].map(([label, fields]) => ({ label, fields }));
  return { name, columns: figures.map((figure) => figure.label), printColumns, printLayout: { orientation: "landscape" }, rows: rows.map((row, index) => ({ id: String(index), cells: figures.map((figure) => figure.read(row)) })) };
}

export function batchFigures<T extends ProductionBatch>(): Figure<T>[] {
  return [
    { label: "Batch", read: (row) => row.batchNumber ?? "No number" },
    { label: "Product", under: "Batch", read: (row) => row.productName },
    { label: "Product code", sheetOnly: true, read: (row) => row.productCode },
    { label: "Department", sheetOnly: true, read: (row) => row.departmentName },
    { label: "Batch size", under: "Batch", read: (row) => row.halfBatch ? "Half batch" : "Full batch" },
  ];
}
export function styleFigures<T extends { productName: string | null; productCode: string | null; packingStyle: string | null }>(): Figure<T>[] {
  return [
    { label: "Product", read: (row) => row.productName }, { label: "Product code", sheetOnly: true, read: (row) => row.productCode },
    { label: "Packing style", under: "Product", read: (row) => row.packingStyle ?? "No packing style" },
  ];
}

export interface Formula { name: string; text: string }
/** How each figure is worked out, on the screen, on paper and in the spreadsheet. */
export const formulaSheet = (formulas: readonly Formula[]): ReportSheet => figureSheet<Formula>("How it is worked out", [{ label: "Figure", read: (item) => item.name }, { label: "How", read: (item) => item.text }], formulas);

export interface SummaryFact { label: string; value: string; note: string }
export const summarySheet = (facts: readonly SummaryFact[]): ReportSheet =>
  figureSheet<SummaryFact>("Summary", [{ label: "Figure", read: (fact) => fact.label }, { label: "Value", read: (fact) => fact.value }, { label: "Worked out from", read: (fact) => fact.note }], facts);

export const commonFilters = (report: ProductionReportData) => [
  { label: "Days", value: daysShown(report) }, { label: "Department", value: report.departmentName ?? "All production departments" },
  { label: "Product", value: report.productId ? report.productName ?? "A product without batches in these days" : "All products" },
];
