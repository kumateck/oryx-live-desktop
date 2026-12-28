import type { z } from "zod";
import { validateInWorker } from "@/shared/attachments/validation-client";
import { formatDateTime } from "@/shared/format/dates";
import type { ReportBook } from "@/shared/reports/report-data";
import { budgetStatusLabel, centreText, kindLabel, monthNames, type budgetExportSchema } from "./budgets";
import type { LedgerCompany } from "./ledger";

export interface BudgetFileRow { row: number; account: string; costCentre: string; months: string[] }
export const largestBudgetFile = 5 * 1024 * 1024;
const mostRows = 5000; const sheetName = "Budget lines"; const months = 12;
const headings = (startDate: string) => ["Account number", "Account", "Cost centre code", ...monthNames(startDate)];

/** The rows of a filled sheet as words. The server reads them, so every bad row is named there. The order of the columns is that of the template. */
export async function readBudgetRows(bytes: ArrayBuffer): Promise<BudgetFileRow[]> {
  const { default: Excel } = await import("exceljs"); const workbook = new Excel.Workbook(); await workbook.xlsx.load(bytes);
  const sheet = workbook.worksheets.find((item) => item.name.trim().toLowerCase() === sheetName.toLowerCase());
  if (!sheet) throw new Error(`The file has no sheet named "${sheetName}". Use the file from Download sheet.`);
  if (sheet.actualRowCount > mostRows + 1) throw new Error(`Load at most ${mostRows} lines.`);
  const word = (row: number, column: number): string => {
    const cell = sheet.getCell(row, column);
    if (cell.formula) throw new Error(`Cell ${cell.address} holds a formula. Paste its value instead.`);
    return (typeof cell.value === "number" ? String(cell.value) : cell.text).trim();
  };
  if (word(1, 1).toLowerCase() !== "account number" || word(1, 3).toLowerCase() !== "cost centre code") throw new Error("The headings of the sheet were changed. Use the file from Download sheet.");
  const rows: BudgetFileRow[] = [];
  for (let row = 2; row <= sheet.rowCount; row++) {
    const found = { row, account: word(row, 1), costCentre: word(row, 3), months: Array.from({ length: months }, (_, index) => word(row, index + 4)) };
    if (found.account || found.costCentre || found.months.some(Boolean)) rows.push(found);
  }
  if (rows.length === 0) throw new Error("The sheet has no lines.");
  return rows;
}

export async function readBudgetFile(file: File, signal: AbortSignal): Promise<BudgetFileRow[]> {
  if (!/\.xlsx$/i.test(file.name) || !file.size || file.size > largestBudgetFile) throw new Error("Choose an Excel workbook (.xlsx) of at most 5 MB.");
  return readBudgetRows(await validateInWorker(await file.arrayBuffer(), "xlsx", signal));
}

/** The workbook of one budget. Its first sheet can be changed and loaded again, so it holds nothing but the lines; the notice and the person are on the other sheet. */
export function budgetBook(file: z.infer<typeof budgetExportSchema>, company: LedgerCompany): ReportBook {
  const { budget } = file;
  return {
    title: `Budget ${budget.year} version ${budget.number}`, generatedAt: file.exportedAt, warnings: [],
    filters: [{ label: "Notice", value: file.notice }, { label: "Company", value: file.company }, { label: "Budget", value: `${budget.name}, ${kindLabel(budget.kind)}, ${budgetStatusLabel(budget.status)}` },
      { label: "Currency", value: company.ledgerCurrency.name ?? "" }, { label: "Exported", value: formatDateTime(file.exportedAt) ?? file.exportedAt }],
    sheets: [{ name: sheetName, columns: headings(budget.startDate), rows: budget.lines.map((line) => ({ id: line.id, cells: [line.accountNumber, `${line.accountName}${line.costCentreCode ? `, ${centreText(line)}` : ""}`, line.costCentreCode ?? "", ...line.months] })) }],
  };
}
