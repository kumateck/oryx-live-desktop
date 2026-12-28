import { z } from "zod";
import { expenseKind, type ExpenseChoices, type ExpenseDetail, type ExpenseKind, type ExpenseLine } from "./expenses";
import { chosen, dateText, localDay } from "./ledger";

export const option = z.object({ value: z.string(), label: z.string() }).nullable();
export const words = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
const needed = (message: string, most: number) => words(most).min(1, message);
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const cents = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
/** An amount as the server takes it: above zero, with at most 2 decimals. A number field that is emptied gives NaN, which means no amount. */
const amount = z.union([z.nan().transform((): number | null => null), z.number().nullable()]);
const isAmount = (value: number | null): value is number => value !== null && value > 0 && cents(value);
const amountNeeded = amount.refine((value): boolean => isAmount(value), "Enter an amount above zero with at most 2 decimals");
export const amountLimit = amount.refine((value) => value === null || isAmount(value), "Enter an amount above zero with at most 2 decimals, or leave it empty");

/** The kinds that are a list of costs. They share one form. */
export type CostKind = typeof expenseKind.claim | typeof expenseKind.voucher | typeof expenseKind.bill;
const receiptKept = z.object({ id: z.string(), name: z.string() }).nullable();
const costLine = z.object({ date: day("Choose the day"), category: chosen("Choose the type of expense"), project: option, centre: option, description: needed("Say what it was", 300), currency: option, amount, merchant: words(200), receiptNumber: words(100),
  file: z.instanceof(File).nullable(), kept: receiptKept, noReceiptReason: words(300), allowance: option, toDate: z.date().nullable(), days: z.number().nullable(), months: z.number().nullable(), firstMonth: z.string().nullable() });
export type CostLineValues = z.infer<typeof costLine>;

/** From the first to the last day, both counted. */
export const mostDays = (from: Date, to: Date) => Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86_400_000) + 1;

export const costFormSchema = (kind: CostKind) => z.object({ title: needed(kind === expenseKind.claim ? "Say what the claim is for" : kind === expenseKind.bill ? "Say what the bill is for" : "Say what the cash was spent on", 300),
  person: option, advance: option, box: option, supplier: option, memo: option, date: z.date().nullable(), document: words(100), dueDate: z.date().nullable(), currency: option, file: z.instanceof(File).nullable(), kept: receiptKept, lines: costLine.array().min(1, "Enter at least one cost").max(100, "Enter at most 100 costs") })
  .superRefine((form, context) => {
    const wrong = (path: (string | number)[], message: string) => context.addIssue({ code: "custom", path, message });
    if (kind !== expenseKind.claim && !form.date) wrong(["date"], kind === expenseKind.bill ? "Choose the date of the bill" : "Choose the day it was paid");
    if (kind === expenseKind.voucher && !form.box) wrong(["box"], "Choose the petty cash box");
    if (kind === expenseKind.bill) {
      if (!form.document) wrong(["document"], "Enter the number on the bill");
      if (!form.currency) wrong(["currency"], "Choose the currency of the bill");
      if (!form.memo && !form.supplier) wrong(["supplier"], "Choose the supplier, or a service memo");
      if (form.date && form.dueDate && form.dueDate < form.date) wrong(["dueDate"], "The bill is due on its own day or later");
    }
    form.lines.forEach((line, index) => {
      const at = (name: keyof CostLineValues, message: string) => wrong(["lines", index, name], message);
      if (line.allowance) {
        if (line.date && line.toDate && line.toDate < line.date) at("toDate", "The last day is not before the first");
        if (line.days !== null && (line.days <= 0 || line.days * 2 !== Math.trunc(line.days * 2) || (line.date && line.toDate && line.days > mostDays(line.date, line.toDate)))) at("days", "Enter whole or half days, not more than the trip took");
        return;
      }
      if (!isAmount(line.amount)) at("amount", "Enter an amount above zero with at most 2 decimals");
      if (kind === expenseKind.claim && !line.currency) at("currency", "Choose the currency");
      if (kind !== expenseKind.bill && !line.file && !line.kept && !line.noReceiptReason) at("noReceiptReason", "Add the receipt, or say why there is none");
      if (line.months !== null && (line.months < 2 || !Number.isInteger(line.months))) at("months", "Enter 2 or more whole months, or leave it empty");
    });
  });
export type CostFormValues = z.infer<ReturnType<typeof costFormSchema>>;

export const emptyCost = (currency: CostLineValues["currency"], date: Date | null): CostLineValues => ({ date, category: null, project: null, centre: null, description: "", currency, amount: null, merchant: "", receiptNumber: "", file: null, kept: null, noReceiptReason: "", allowance: null, toDate: null, days: null, months: null, firstMonth: null });

const pick = (id: string | null, label: string | null) => id ? { value: id, label: label ?? id } : null;
const lineValues = (line: ExpenseLine): CostLineValues => ({ ...emptyCost(pick(line.currency.id, line.currency.name), localDay(line.date)), category: pick(line.categoryId, line.category), project: pick(line.projectId, line.project), centre: pick(line.costCentreId, line.costCentre), description: line.description ?? "", amount: line.amount,
  merchant: line.merchant ?? "", receiptNumber: line.receiptNumber ?? "", kept: line.receipt ? { id: line.receipt.id, name: line.receipt.name } : null, noReceiptReason: line.noReceiptReason ?? "", allowance: pick(line.allowanceId, line.allowance), toDate: line.toDate ? localDay(line.toDate) : null, days: line.days });
/** A new form, or the draft that is changed. */
export const costValues = (draft: ExpenseDetail | null, start: Partial<CostFormValues>, line: CostLineValues): CostFormValues => ({ title: draft?.title ?? "", person: draft && !draft.isMine ? pick(draft.employeeId, draft.who) : null, advance: draft ? pick(draft.advanceId, draft.advance) : null, box: null, supplier: null, memo: null, date: null, document: "",
  dueDate: null, currency: null, file: null, kept: null, lines: draft?.lines.length ? draft.lines.map(lineValues) : [line], ...start });

/** The request for a list of costs. `receipts` holds the numbers of the files just sent. */
export function costRequest(kind: CostKind, values: CostFormValues, receipts: ReadonlyMap<File, string>, requestId: string, version: number) {
  const receipt = (file: File | null, kept: { id: string } | null) => (file ? receipts.get(file) : undefined) ?? kept?.id ?? null;
  const on = (date: Date | null) => date ? dateText(date) : null;
  return { requestId, version, title: values.title, ...(kind === expenseKind.claim ? { employeeId: values.person?.value ?? null, advanceId: values.advance?.value ?? null } : { date: on(values.date), receiptId: receipt(values.file, values.kept) }),
    ...(kind === expenseKind.voucher ? { boxId: values.box?.value ?? null } : {}),
    ...(kind === expenseKind.bill ? { document: values.document, dueDate: on(values.dueDate), currencyId: values.currency?.value ?? null, serviceMemoId: values.memo?.value ?? null, partyId: values.memo ? null : values.supplier?.value ?? null } : {}),
    lines: values.lines.map((line) => ({ ...(line.date ? { date: dateText(line.date) } : {}), categoryId: line.category?.value ?? "", projectId: line.project?.value ?? null, costCentreId: line.centre?.value ?? null, description: line.description,
      ...(line.allowance ? { allowanceId: line.allowance.value, toDate: on(line.toDate), days: line.days, amount: 0 } : { currencyId: kind === expenseKind.claim ? line.currency?.value ?? null : null, amount: line.amount ?? 0, merchant: line.merchant || null, receiptNumber: line.receiptNumber || null,
        receiptId: receipt(line.file, line.kept), noReceiptReason: line.noReceiptReason || null }),
      ...(kind === expenseKind.bill && line.months ? { spreadMonths: line.months, spreadFrom: line.firstMonth ? `${line.firstMonth}-01` : null } : {}) })) };
}

/** The total of each currency, once every line has an amount of its own. An allowance is worked out by the server. */
export function costTotals(kind: CostKind, values: Pick<CostFormValues, "lines">, choices: ExpenseChoices): { currencyId: string; amount: number }[] {
  const totals = new Map<string, number>();
  for (const line of values.lines) {
    const allowance = line.allowance ? choices.allowances.find((item) => item.id === line.allowance?.value) : undefined;
    const days = line.days ?? (line.date ? mostDays(line.date, line.toDate ?? line.date) : 0);
    const [currencyId, worth] = allowance ? [allowance.currency.id, allowance.dailyAmount * days] : [kind === expenseKind.claim ? line.currency?.value ?? "" : "", line.amount ?? 0];
    if (worth > 0) totals.set(currencyId, Number(((totals.get(currencyId) ?? 0) + worth).toFixed(2)));
  }
  return [...totals].map(([currencyId, worth]) => ({ currencyId, amount: worth }));
}

export const advanceFormSchema = z.object({ title: needed("Say what the advance is for", 300), person: option, date: day("Choose the day"), amount: amountNeeded, currency: chosen("Choose the currency"), dueDate: z.date().nullable() })
  .refine((form) => !form.date || !form.dueDate || form.dueDate >= form.date, { path: ["dueDate"], message: "Choose a day after the advance" });
export type AdvanceFormValues = z.infer<typeof advanceFormSchema>;
export const payFormSchema = z.object({ date: day("Choose the day it was paid"), box: option });
export type PayFormValues = z.infer<typeof payFormSchema>;
/** Money back from an advance, cash to or from the bank, and a count of a box. A count may find nothing. */
export const cashFormSchema = (kind: ExpenseKind) => z.object({ date: day("Choose the day"), amount: kind === expenseKind.count ? amount.refine((value) => value !== null && value >= 0 && cents(value), "Enter what was counted, zero or more with at most 2 decimals") : amountNeeded, box: option });
export type CashFormValues = z.infer<ReturnType<typeof cashFormSchema>>;
export const endFormSchema = (accountNeeded: boolean, message: string) => z.object({ date: day("Choose the day"), title: needed(message, 300), account: option }).refine((form) => !accountNeeded || Boolean(form.account), { path: ["account"], message: "Choose the account" });
export type EndFormValues = z.infer<ReturnType<typeof endFormSchema>>;
export const approvalFormSchema = (reason: "optional" | "needed") => z.object({ date: day("Choose the day"), reason: reason === "needed" ? needed("Give the reason", 500) : words(500) });
export type ApprovalFormValues = z.infer<ReturnType<typeof approvalFormSchema>>;
export const boxFormSchema = z.object({ name: needed("Name the box", 100), currency: chosen("Choose the currency"), keeper: chosen("Choose who keeps the box"), fixedAmount: amountNeeded, isClosed: z.boolean() });
export type BoxFormValues = z.infer<typeof boxFormSchema>;
export const projectFormSchema = z.object({ code: needed("Enter a code", 30), name: needed("Name the project", 200), research: option, budget: amountLimit, spentBefore: amountLimit });
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export const typeFormSchema = z.object({ name: needed("Name the type", 100), account: chosen("Choose the account"), neverCapitalise: z.boolean(), isClosed: z.boolean() });
export type TypeFormValues = z.infer<typeof typeFormSchema>;
export const allowanceFormSchema = z.object({ place: needed("Name the place", 100), currency: chosen("Choose the currency"), level: option, dailyAmount: amountNeeded, fromDate: day("Choose the first day"), isTaxed: z.boolean() });
export type AllowanceFormValues = z.infer<typeof allowanceFormSchema>;
