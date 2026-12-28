import { z } from "zod";
import { formatDateTime } from "@/shared/format/dates";
import type { ReportBook, ReportRow, ReportSheet } from "@/shared/reports/report-data";
import { currencyName, dateText, ledgerDate, ledgerRoot } from "./ledger";
import { lastMonthEnd } from "./groups";
import { addressDay, statementDates, statementRow } from "./statements";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const maybeCurrency = currency.nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => item.array().nullish().transform((value) => value ?? []);
/** A column without an id adds up the companies this person may not open. */
const columnSchema = z.object({ companyId: text, name: z.string(), share: maybeNumber, currency: maybeCurrency, closingRate: maybeNumber });
export type GroupColumn = z.infer<typeof columnSchema>;
const detailSchema = z.object({ companyId: z.string(), accountId: z.string(), number: z.string(), name: z.string(), ledger: z.number(), amount: z.number(), from: text, to: z.string() });
export type GroupDetail = z.infer<typeof detailSchema>;
const rowSchema = z.object({ kind: z.number(), label: z.string(), number: text, groupAccountId: text, line: maybeNumber, companies: list(z.number()), adjustments: maybeNumber, amount: maybeNumber, details: list(detailSchema) });
export type GroupRow = z.infer<typeof rowSchema>;
const adjustmentSchema = z.object({ kind: z.number(), label: z.string(), companyId: text, otherCompanyId: text, lines: list(z.object({ groupAccountId: text, line: maybeNumber, number: text, label: z.string(), amount: z.number() })) });
export type GroupAdjustment = z.infer<typeof adjustmentSchema>;
const problemSchema = z.object({ code: z.number(), effect: z.number(), companyId: text, otherCompanyId: text, detail: z.string() });
export type GroupProblem = z.infer<typeof problemSchema>;
export const groupReportSchema = z.object({ groupId: z.string(), group: z.string(), currency, from: z.string(), to: z.string(), calculatedAt: z.string(), columns: list(columnSchema), profitAndLoss: list(rowSchema), balanceSheet: list(rowSchema), adjustments: list(adjustmentSchema), problems: list(problemSchema), canPublish: z.boolean() });
export type GroupReport = z.infer<typeof groupReportSchema>;
export const reportSummarySchema = z.object({ id: z.string(), from: z.string(), to: z.string(), version: z.number(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text });
export type ReportSummary = z.infer<typeof reportSummarySchema>;
export const groupExportSchema = z.object({ notice: z.string(), exportedAt: z.string(), exportedBy: text, version: maybeNumber, report: groupReportSchema });
export type GroupExport = z.infer<typeof groupExportSchema>;

export const reportStatusLabel = (status: number) => ["Waits to be published", "Published", "Rejected"][status] ?? "Unknown";
export const reportViews = [{ view: "profit-and-loss", label: "Profit and loss" }, { view: "balance-sheet", label: "Balance sheet" }, { view: "adjustments", label: "Adjustments" }] as const;
export const statementTabs = [...reportViews, { view: "versions", label: "Saved versions" }] as const;
export type ReportView = (typeof statementTabs)[number]["view"];
/** What a problem does: 0 stops the figures, 1 stops publishing, 2 is only worth knowing. */
export const problemEffect = ["No figures until this is solved", "Cannot be published until this is solved", "Worth knowing"] as const;

/** The days the address asks for; without any, this year up to the end of last month. */
export function readDays(params: URLSearchParams, today = new Date()): { from: string; to: string } {
  const to = addressDay(params.get("to")) ?? dateText(lastMonthEnd(today));
  const from = addressDay(params.get("from")) ?? `${to.slice(0, 4)}-01-01`;
  return from <= to ? { from, to } : { from: `${to.slice(0, 7)}-01`, to };
}
const names = (report: GroupReport) => new Map(report.columns.flatMap((column) => column.companyId ? [[column.companyId, column.name] as const] : []));
/** The companies of an adjustment or a problem, as far as this person may know them. */
export const companiesOf = (report: GroupReport, item: { companyId: string | null; otherCompanyId: string | null }) => [item.companyId, item.otherCompanyId].flatMap((id) => id ? [names(report).get(id) ?? "A company of the group"] : []).join(" and ") || null;
/** The lines behind an account of one company, in that company's own books. It needs access to the company. */
export function detailPath(detail: GroupDetail): string {
  const params = new URLSearchParams({ company: detail.companyId, view: detail.from ? "profit-and-loss" : "balance-sheet", from: detail.from?.slice(0, 10) ?? `${detail.to.slice(0, 4)}-01-01`, to: detail.to.slice(0, 10) });
  return `${ledgerRoot}/accounts/${encodeURIComponent(detail.accountId)}/movements?${params.toString()}`;
}

/** The workbook of combined statements: one sheet for each statement and one with every adjustment, so each figure can be added up again. */
export function groupBook(file: GroupExport): ReportBook {
  const { report } = file; const dates = statementDates(report.from, report.to); const money = currencyName(report.currency); const person = file.exportedBy ?? "";
  const version = file.version === null ? "Worked out now" : `Version ${file.version}`;
  const notes = (title: string): ReportRow[] => [`${file.notice}. ${report.group}`, `${title}, ${dates}. Amounts in ${money}. ${version}`, `Exported by ${person} on ${formatDateTime(file.exportedAt) ?? file.exportedAt}`].map((line, index) => ({ id: `note-${index}`, cells: [line], heading: "note" }));
  const sheet = (name: string, columns: string[], rows: ReportRow[], first: number): ReportSheet => ({ name, columns, rows: [...notes(name), ...rows], columnGroups: [{ label: "", labels: columns }], moneyColumns: columns.map((_, index) => index).filter((index) => index >= first), negatives: "brackets" });
  const statement = (name: string, rows: readonly GroupRow[]) => sheet(name, ["Number", "Account", ...report.columns.map((column) => column.name), "Adjustments", "Group"], rows.map((row, index) => row.kind === statementRow.heading ? { id: String(index), cells: [row.label], heading: "section" }
    : { id: String(index), cells: [row.number, row.label, ...row.companies, row.adjustments, row.amount], ...(row.kind === statementRow.account ? {} : { total: true }) }), 2);
  const adjustments = report.adjustments.flatMap((item, index): ReportRow[] => [{ id: `a${index}`, cells: [[item.label, companiesOf(report, item)].filter(Boolean).join(": ")], heading: "section" },
    ...item.lines.map((line, row) => ({ id: `a${index}-${row}`, cells: [line.number, line.label, line.amount > 0 ? line.amount : null, line.amount < 0 ? -line.amount : null] }))]);
  return { title: `Combined statements ${report.from.slice(0, 10)} to ${report.to.slice(0, 10)}`, generatedAt: file.exportedAt, filters: [{ label: "Notice", value: file.notice }, { label: "Group", value: report.group }, { label: "Dates", value: dates }, { label: "Currency", value: money }, { label: "Figures", value: version }],
    sheets: [statement("Profit and loss", report.profitAndLoss), statement("Balance sheet", report.balanceSheet), sheet("Adjustments", ["Number", "Account", "Debit", "Credit"], adjustments, 2)], warnings: report.problems.map((item) => item.detail) };
}
export const reportName = (report: Pick<ReportSummary, "from" | "to" | "version">) => `${ledgerDate(report.from)} to ${ledgerDate(report.to)}, version ${report.version}`;
