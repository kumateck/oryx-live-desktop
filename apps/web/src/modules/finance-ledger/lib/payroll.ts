import { z } from "zod";
import { accountSchema, chosen, dayInBooks, ledgerRoot, localDay, roleLabel, type LedgerCompany } from "./ledger";

// The numbers are the server's.
export const payrollStatus = { waiting: 0, approved: 1, rejected: 2, reversed: 3 } as const;
export const payrollKind = { regular: 0, offCycle: 1, correction: 2 } as const;
export const payItemKind = { pay: 0, deduction: 1, employer: 2 } as const;
const kinds = ["Regular", "Off-cycle", "Correction"] as const;
export const payrollKindLabel = (kind: number) => kinds[kind] ?? "Other";
export const payrollKindOptions = [{ value: "0", label: "Regular, for the whole period" }, { value: "1", label: "Off-cycle, on top of the regular one" }] as const;
const itemKinds = ["Pay", "Deduction", "Employer cost"] as const;
export const payItemKinds = itemKinds.map((label, value) => ({ value: String(value), label }));
export const payItemKindLabel = (kind: number) => itemKinds[kind] ?? "Other";
export const provisionKinds = [{ value: "0", label: "Leave" }, { value: "1", label: "End of service" }] as const;
export const provisionKindLabel = (kind: number) => kind === 0 ? "Leave" : "End of service";
/** The debts a deduction can make. An employer cost cannot take back a loan. */
export const debtUses = [81, 82, 83, 84, 85, 86] as const;
const loansUse = 86;
export const debtUseOptions = (kind: number) => debtUses.filter((use) => use !== loansUse || kind === payItemKind.deduction).map((use) => ({ value: String(use), label: roleLabel(use) }));
export const debtUse = (value: string | undefined) => debtUses.find((use) => String(use) === value);
export const isLoan = (value: string | undefined) => value === String(loansUse);
/** The account whose cost batches take at an approved rate. Only it names a work centre. */
const labourPool = 10;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const entryLink = z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null);
export const payrollSummarySchema = z.object({ id: z.string(), kind: z.number(), reference: z.string(), staffGroup: z.string(), periodStart: z.string(), periodEnd: z.string(), date: z.string(), currency, grossPay: z.number(), employerCost: z.number(), netPay: z.number(),
  source: z.number(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), entry: entryLink, waitReason: text });
export type PayrollSummary = z.infer<typeof payrollSummarySchema>;
export const payrollSchema = payrollSummarySchema.extend({ payDate: z.string(), people: z.number(), deductions: z.number(), items: z.object({ name: z.string(), kind: z.number(), amount: z.number() }).array(),
  costs: z.object({ department: z.string(), workCentre: text, account: text, amount: z.number() }).array(), debts: z.object({ use: z.number(), body: text, amount: z.number(), dueDate: z.string() }).array(),
  decidedBy: text, decidedAt: text, decisionReason: text, correctsId: text, correctsReference: text, reversedBy: entryLink, attention: z.string().array().nullish().transform((value) => value ?? []) });
export type Payroll = z.infer<typeof payrollSchema>;
/** Approved, and ORYX has not written its entry yet. */
export const onItsWay = (row: Pick<PayrollSummary, "status" | "entry">) => row.status === payrollStatus.approved && !row.entry;
export const payrollStatusLabel = (row: Pick<PayrollSummary, "status" | "entry">) => row.status === payrollStatus.waiting ? "Awaiting approval" : row.status === payrollStatus.rejected ? "Rejected" : row.status === payrollStatus.reversed ? "Reversed" : row.entry ? "Posted" : "Approved, not posted yet";
export const payrollPath = (id: string, company: string) => `${ledgerRoot}/payroll/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

export const runOptionSchema = z.object({ id: z.string(), periodStart: z.string(), periodEnd: z.string() });
export const templateSchema = z.object({ fileName: z.string(), content: z.string() });
export const uploadAnswerSchema = z.object({ id: text, errors: z.object({ row: z.number(), column: text, problem: z.string() }).array().nullish().transform((value) => value ?? []) });
export type UploadAnswer = z.infer<typeof uploadAnswerSchema>;
/** The bytes of a file the server sent inside its answer. */
export const fileBytes = (content: string) => Uint8Array.from(atob(content), (letter) => letter.charCodeAt(0));

export const payItemSchema = z.object({ id: z.string(), code: z.string(), name: z.string(), kind: z.number(), use: maybeNumber, body: text, dueDay: maybeNumber, accountId: text, isClosed: z.boolean(), version: z.number() });
export type PayItem = z.infer<typeof payItemSchema>;
export const payDepartmentSchema = z.object({ id: z.string(), name: z.string(), departmentId: text, parts: z.object({ accountId: z.string(), workCentre: text, percent: z.number() }).array(), isClosed: z.boolean(), version: z.number() });
export type PayDepartment = z.infer<typeof payDepartmentSchema>;
export const groupChangeSchema = z.object({ id: z.string(), oldPeople: z.number(), people: z.number(), reason: z.string(), status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text });
export type GroupChange = z.infer<typeof groupChangeSchema>;
export const payrollSetupSchema = z.object({ smallestGroup: z.number(), groupChanges: groupChangeSchema.array(), items: payItemSchema.array(), departments: payDepartmentSchema.array(), unmapped: z.object({ id: z.string(), name: z.string() }).array(), accounts: accountSchema.array(), workCentres: z.string().array() });
export type PayrollSetup = z.infer<typeof payrollSetupSchema>;
export const accountName = (setup: PayrollSetup, id: string | null) => { const account = setup.accounts.find((item) => item.id === id); return account ? `${account.number} ${account.name}` : "A closed account"; };
export const takesWorkCentre = (setup: PayrollSetup, accountId: string) => setup.accounts.some((item) => item.id === accountId && item.role === labourPool);
/** The day of the month after the payroll. */
export const dueText = (item: Pick<PayItem, "kind" | "dueDay">) => item.kind === payItemKind.pay ? "–" : item.dueDay ? `Day ${item.dueDay} of the next month` : "Last day of the next month";

export const provisionSchema = z.object({ id: z.string(), kind: z.number(), date: z.string(), currency, amount: z.number(), people: z.number(), basis: z.string(), status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text, entry: entryLink, waitReason: text });
export type StaffProvision = z.infer<typeof provisionSchema>;

const labourRow = z.object({ workCentre: text, actual: z.number(), planned: maybeNumber, hours: z.number(), charged: z.number(), actualHourly: maybeNumber });
export const labourCostSchema = z.object({ rows: labourRow.array(), actual: z.number(), charged: z.number(), ledger: z.number() });
export type LabourCost = z.infer<typeof labourCostSchema>;
export interface Months { from: string; to: string }
const month = /^\d{4}-(0[1-9]|1[0-2])$/;
/** Whole months from the address, or the month of today in the books. */
export function readMonths(params: URLSearchParams, company: LedgerCompany, today = new Date()): Months {
  const day = dayInBooks(company, today); const now = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}`;
  const read = (name: string) => { const value = params.get(name); return value && month.test(value) ? value : null; };
  const to = read("to") ?? read("from") ?? now; const from = read("from") ?? to;
  return from <= to ? { from, to } : { from: to, to };
}
export function monthDays({ from, to }: Months): Months {
  const last = localDay(`${to}-01`); last.setMonth(last.getMonth() + 1, 0);
  return { from: `${from}-01`, to: `${to}-${String(last.getDate()).padStart(2, "0")}` };
}

const option = z.object({ value: z.string(), label: z.string() });
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
const money = (message: string) => z.number({ message }).refine((value) => Number(value.toFixed(2)) === value, "Use at most 2 decimals");
const people = z.number({ message: "Enter how many people" }).int("Enter whole people").min(1, "Enter how many people");
export const runFormSchema = z.object({ run: chosen("Choose the payroll run"), reference: words("Enter the payroll number", 60), currency: chosen("Choose the currency staff are paid in"), payDate: day("Choose the day staff are paid") });
export type RunFormValues = z.infer<typeof runFormSchema>;
export const sheetFormSchema = z.object({ kind: chosen("Choose the kind of payroll"), reference: words("Enter the payroll number", 60), staffGroup: words("Say who is on this payroll", 60), start: day("Choose the first day"), end: day("Choose the last day"), payDate: day("Choose the day staff are paid"),
  currency: chosen("Choose the currency staff are paid in"), people, netPay: money("Enter the net pay"), file: z.instanceof(File).nullable().refine((value): boolean => Boolean(value), "Choose the filled template") })
  .refine((value) => !value.start || !value.end || value.end >= value.start, { path: ["end"], message: "The last day comes before the first" })
  .refine((value) => value.kind?.value === String(payrollKind.correction) || value.netPay >= 0, { path: ["netPay"], message: "Enter zero or more" });
export type SheetFormValues = z.infer<typeof sheetFormSchema>;
export const payItemFormSchema = z.object({ code: words("Enter the code used on the sheet", 40).regex(/^[A-Za-z0-9-]*$/, "Use letters, digits or dashes"), name: words("Enter the name", 100), kind: chosen("Choose the kind"), use: option.nullable(), body: z.string().trim().max(100, "Keep this within 100 characters"),
  // An empty number box gives no number, which is the last day of the month.
  dueDay: z.number().or(z.nan()).nullable(), account: option.nullable(), isClosed: z.boolean() }).superRefine((value, check) => {
  if (!value.kind || value.kind.value === String(payItemKind.pay)) return;
  const use = debtUse(value.use?.value);
  if (use === undefined || !debtUseOptions(Number(value.kind.value)).some((item) => item.value === value.use?.value)) check.addIssue({ code: "custom", path: ["use"], message: "Choose which debt this makes" });
  if (!isLoan(value.use?.value) && !value.body) check.addIssue({ code: "custom", path: ["body"], message: "Name who is owed" });
  if (value.dueDay !== null && !Number.isNaN(value.dueDay) && (!Number.isInteger(value.dueDay) || value.dueDay < 1 || value.dueDay > 31)) check.addIssue({ code: "custom", path: ["dueDay"], message: "Enter a day from 1 to 31" });
});
export type PayItemFormValues = z.infer<typeof payItemFormSchema>;
const partForm = z.object({ accountId: z.string().min(1, "Choose an account"), workCentre: z.string(), percent: z.number({ message: "Enter the part" }).positive("Enter a part above zero").max(100, "At most 100") });
/** What the parts come to, without the stray last digit adding can leave. */
export const partsTotal = (parts: readonly { percent: number }[]) => Number(parts.reduce((sum, part) => sum + (Number.isFinite(part.percent) ? part.percent : 0), 0).toFixed(2));
export const payDepartmentFormSchema = z.object({ name: words("Enter the name", 100), department: option.nullable(), isClosed: z.boolean(), parts: partForm.array().min(1, "Say where the cost goes").max(20, "At most 20 parts").refine((parts) => partsTotal(parts) === 100, "The parts must add up to 100 percent") });
export type PayDepartmentFormValues = z.infer<typeof payDepartmentFormSchema>;
export const groupFormSchema = z.object({ people: z.number({ message: "Enter the number of people" }).int("Enter whole people").min(3, "Choose from 3 to 100 people").max(100, "Choose from 3 to 100 people"), reason: words("Give the reason", 500) });
export type GroupFormValues = z.infer<typeof groupFormSchema>;
export const provisionFormSchema = z.object({ kind: chosen("Choose leave or end of service"), date: day("Choose the day"), currency: chosen("Choose the currency"), amount: money("Enter the whole amount owed").refine((value) => value >= 0, "Enter zero or more"), people, basis: words("Say how it was worked out", 300) });
export type ProvisionFormValues = z.infer<typeof provisionFormSchema>;
