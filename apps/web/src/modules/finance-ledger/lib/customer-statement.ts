import type { ReportBook, ReportRow, ReportSheet } from "@/shared/reports/report-data";
import type { CustomerStatement, StatementPart } from "./credit";
import { currencyName, ledgerDate } from "./ledger";

export const partAges = (part: StatementPart) => [["Not due", part.notDue], ["1–30 days", part.days1To30], ["31–60 days", part.days31To60], ["61–90 days", part.days61To90], ["Over 90 days", part.over90], ["Not matched yet", part.unmatched]] as const;
export const statementPeriod = (statement: CustomerStatement) => `${ledgerDate(statement.from)} to ${ledgerDate(statement.to)}`;

/** The workbook of a customer statement: one sheet for each currency, as it is printed. */
export function customerStatementBook(statement: CustomerStatement, madeAt: string): ReportBook {
  const columns = ["Date", "Document", "Description", "Due", "Charged", "Paid", "Balance"];
  const sheets = statement.parts.map((part): ReportSheet => {
    const note = (id: string, text: string): ReportRow => ({ id, cells: [text], heading: "note" });
    const rows: ReportRow[] = [note("who", `${statement.company}. Statement for ${statement.customer}`), note("when", `${statementPeriod(statement)}. Amounts in ${currencyName(part.currency)}`),
      { id: "opening", cells: [ledgerDate(statement.from), "Opening balance", null, null, null, null, part.opening], total: true },
      ...part.lines.map((line, index): ReportRow => ({ id: `line-${index}`, cells: [ledgerDate(line.date), line.document, line.description, line.dueDate ? ledgerDate(line.dueDate) : null, line.charged || null, line.paid || null, line.balance] })),
      { id: "closing", cells: [ledgerDate(statement.to), "Closing balance", null, null, part.charged, part.paid, part.closing], total: true },
      note("ages", "How late the closing balance is"), ...partAges(part).map(([label, value]): ReportRow => ({ id: label, cells: [null, label, null, null, null, null, value] }))];
    return { name: currencyName(part.currency), columns, rows, columnGroups: [{ label: "", labels: columns }], moneyColumns: [4, 5, 6], negatives: "brackets" };
  });
  return { title: `Statement ${statement.customer} ${statement.to.slice(0, 10)}`, generatedAt: madeAt, filters: [{ label: "Company", value: statement.company }, { label: "Customer", value: statement.customer }, { label: "Dates", value: statementPeriod(statement) }], sheets, warnings: [] };
}
