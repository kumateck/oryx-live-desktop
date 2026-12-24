import { formatDateTime } from "@/shared/format/dates";
import type { ReportBook, ReportRow, ReportSheet } from "@/shared/reports/report-data";
import { currencyName, typeLabel } from "./ledger";
import { statementDates, statementRow, statementViews, type Statement, type StatementExport } from "./statements";

const statementRows = (statement: Statement): ReportRow[] => statement.rows.map((row, index) => row.kind === statementRow.heading ? { id: String(index), cells: [row.label], heading: "section" }
  : { id: String(index), cells: [row.number, row.label, row.amount, ...(statement.compareTo ? [row.comparison] : [])], ...(row.kind === statementRow.account ? {} : { total: true }) });

/** The workbook of one statement. The notice, company, dates, currency and person are on the statement sheet too, so a copied sheet still carries them. */
export function statementBook(file: StatementExport): ReportBook | null {
  const { statement, trialBalance } = file;
  const shown = statement ?? trialBalance; if (!shown) return null;
  const title = statementViews.find((item) => item.kind === (statement ? statement.kind : 0))?.label ?? "Statement";
  const to = statement?.to ?? trialBalance?.asOf ?? ""; const dates = to ? statementDates(statement?.from ?? null, to) : "";
  const compared = statement?.compareTo ? statementDates(statement.compareFrom, statement.compareTo) : null;
  const currency = currencyName(shown.currency);
  const person = file.exportedBy ?? "";
  const filters = [{ label: "Notice", value: file.notice }, { label: "Company", value: file.company }, { label: "Dates", value: dates }, ...(compared ? [{ label: "Compared with", value: compared }] : []), { label: "Currency", value: currency }];
  const columns = statement ? ["Number", "Account", dates, ...(compared ? [compared] : [])] : ["Number", "Account", "Type", "Debit", "Credit"];
  const notes: ReportRow[] = [`${file.notice}. ${file.company}`, `${title}, ${dates}. Amounts in ${currency}`, `Exported by ${person} on ${formatDateTime(file.exportedAt) ?? file.exportedAt}`].map((line, index) => ({ id: `note-${index}`, cells: [line], heading: "note" }));
  const rows: ReportRow[] = statement ? statementRows(statement) : (trialBalance?.lines ?? []).map((line) => ({ id: line.accountId, cells: [line.number, line.name, typeLabel(line.type), line.debit || null, line.credit || null] }));
  if (trialBalance && !statement) rows.push({ id: "total", cells: [null, "Total", null, trialBalance.totalDebit, trialBalance.totalCredit], total: true });
  const sheet: ReportSheet = { name: title, columns, rows: [...notes, ...rows], columnGroups: [{ label: "", labels: columns }], moneyColumns: statement ? [2, 3] : [3, 4], negatives: "brackets" };
  return { title: `${title} ${statement?.from ? `${statement.from.slice(0, 10)} to ` : ""}${to.slice(0, 10)}`, generatedAt: file.exportedAt, filters, sheets: [sheet], warnings: [] };
}
