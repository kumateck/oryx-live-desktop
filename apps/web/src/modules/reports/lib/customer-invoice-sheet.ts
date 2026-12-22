import { reportDate, type ReportCell, type ReportRow, type ReportSheet } from "@/shared/reports/report-data";
import type { CustomerInvoiceRow } from "../schemas/customer-invoices";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
export const invoiceMonth = (year: number, month: number) => monthName.format(Date.UTC(year, month - 1, 1));

/** Every line of this report is a sale, as the client writes it. */
const narration = "SALES";

/** The customer's invoices as the client writes them. Currencies are never added together: each has its own amount column. */
export function customerInvoiceSheet(rows: readonly CustomerInvoiceRow[], period: string, byMonth: boolean): ReportSheet {
  const currencies = [...new Map(rows.map((row) => [row.currencyId, row.currency ?? "no currency"])).entries()];
  const amounts = currencies.length ? currencies.map(([, name]) => `Amount (${name})`) : ["Amount"];
  const columns = ["Date", "Narration", "Invoice number", ...amounts, "Department"];
  const lines: Omit<ReportRow, "id">[] = [];
  const total = (label: string, part: readonly CustomerInvoiceRow[]) => {
    const sums = currencies.map(([id]): ReportCell => { const found = part.filter((row) => row.currencyId === id); return found.length ? found.reduce((sum, row) => sum + row.amount, 0) : ""; });
    lines.push({ total: true, cells: [label, "", "", ...sums, ""] });
  };
  const list = (part: readonly CustomerInvoiceRow[]) => { for (const row of part) lines.push({ cells: [reportDate(row.invoicedAt), narration, row.invoiceNumber ?? "No number",
    ...currencies.map(([id]): ReportCell => id === row.currencyId ? row.amount : ""), row.departmentName ?? "No department"] }); };
  if (byMonth) {
    const months = new Map<string, CustomerInvoiceRow[]>();
    for (const row of rows) { const name = monthName.format(new Date(row.invoicedAt)); months.set(name, [...months.get(name) ?? [], row]); }
    for (const [name, part] of months) { lines.push({ heading: "section", cells: [name] }); list(part); total(`Total for ${name}`, part); }
  } else list(rows);
  if (rows.length) total(`Total for ${period}`, rows);
  return { name: `Invoices ${period}`, columns, columnGroups: [{ label: "", labels: columns }], moneyColumns: amounts.map((_, index) => index + 3), rows: lines.map((row, index) => ({ ...row, id: String(index) })) };
}
