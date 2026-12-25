import { z } from "zod";
import { chosen } from "./ledger";

// Daily work of the stores, quality control, production and sales that the books hear about by themselves. The numbers are the server's.
export const dailyAreas = [
  { label: "Materials", detail: "Materials received, counted, and approved or rejected by quality control" },
  { label: "Supplier invoices", detail: "Invoices of suppliers for materials" },
  { label: "Landed costs", detail: "Freight, duty and clearing added to materials, with late charges" },
  { label: "Production", detail: "Materials used by batches" },
  { label: "Finished goods", detail: "Packs received into the store, counted or destroyed" },
  { label: "Sales", detail: "Deliveries to customers and credit notes" },
  { label: "Payments", detail: "Approved payments, once a person confirms the money moved" },
] as const;
const areaNumbers = [0, 1, 2, 3, 4, 5, 6] as const;
export const areaNumber = (value: string | number | null | undefined) => areaNumbers.find((item) => String(item) === String(value));
export const areaLabel = (area: number) => dailyAreas[area]?.label ?? "Other";

export const dailyStatus = { waiting: 0, sent: 1, noEntry: 2, needsPerson: 3, awaitingPayment: 4, settled: 5 } as const;
export const dailyStatuses = ["Waiting", "In the books", "No entry needed", "Needs a person", "Waiting for payment", "Closed by a person"] as const;
export const dailyStatusLabel = (status: number) => dailyStatuses[status] ?? "Other";
export const statusNumber = (value: string | undefined) => ([0, 1, 2, 3, 4, 5] as const).find((item) => String(item) === value);

const kinds = ["Material received", "Quality decision", "Material counted", "Supplier invoice", "Supplier invoice changed", "Landed cost", "Late landed cost", "Landed cost cancelled", "Material used", "Finished goods moved",
  "Finished goods destroyed", "Delivered", "Delivered by waybill", "Not all delivered", "Invoice issued", "Invoice cancelled", "Credit note", "Credit note cancelled", "Payment approved"] as const;
export const kindLabel = (kind: number | null) => kind === null ? "Batch" : kinds[kind] ?? "Other";
const kindNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] as const;
export const kindNumber = (kind: number | null) => kindNumbers.find((item) => item === kind);
/** Goods that did not reach the customer: only these can be written off. */
export const deliveryShort = 13;
export const settlement = { tryAgain: 0, close: 1, writeOff: 2 } as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
export const dailyAreaSchema = z.object({ area: z.number(), on: z.boolean(), fromDate: text, switchedOnBy: text, usedBy: text, waiting: z.number(), needsPerson: z.number() });
export type DailyArea = z.infer<typeof dailyAreaSchema>;
const ledgerFact = z.object({ id: z.string(), type: z.number(), status: z.number(), waitReason: text, entry: z.object({ id: z.string(), number: z.number().nullish(), status: z.number() }).nullish() });
export const dailyFactSchema = z.object({ id: z.string(), area: z.number(), kind: z.number(), date: z.string(), reference: text, status: z.number(), reason: text, addedLate: z.boolean(), createdBy: text, settledBy: text, facts: ledgerFact.array() });
export type DailyFact = z.infer<typeof dailyFactSchema>;
/** The table looks rows up by their id. */
export const dailyPaymentSchema = z.object({ factId: z.string(), reference: text, paidTo: text, for: text, received: z.boolean(), amount: z.number(), currencyId: z.string(), currency: text, paymentDate: z.string(), recordedBy: text, recordedById: z.string() })
  .transform((item) => ({ ...item, id: item.factId }));
export type DailyPayment = z.infer<typeof dailyPaymentSchema>;
export const dailyBankSchema = z.object({ id: z.string(), name: z.string(), currencyId: z.string(), currency: text });
export type DailyBank = z.infer<typeof dailyBankSchema>;
const finding = z.object({ problem: z.number(), area: z.number(), kind: z.number().nullish().transform((value) => value ?? null), sourceId: z.string(), reference: text, date: z.string(), explanation: text });
export type DailyFinding = z.infer<typeof finding>;
export const dailyCheckSchema = z.object({ id: z.string(), ranAt: z.string(), more: z.boolean(), ranBy: text, compared: z.number(), findings: finding.array() });
/** Before the first check the server answers with an empty one. */
export const hasRun = (check: z.infer<typeof dailyCheckSchema>) => !/^[0-]*$/.test(check.id);
const problems = ["Not in the books", "Not read yet", "Not posted yet", "Needs a person", "Another quantity", "Batch left open"] as const;
export const problemLabel = (problem: number) => problems[problem] ?? "Other";
/** A record that is missing, or says another quantity than the books, can be brought in. */
export const canBringIn = (item: DailyFinding) => (item.problem === 0 || item.problem === 4) && kindNumber(item.kind) !== undefined;

export const batchHoursSchema = z.object({ id: z.string(), batchNumber: z.string(), product: text, kind: z.number(), workCentre: z.string(), hours: z.number(), date: z.string(), status: z.number(), ownMayApprove: z.boolean().default(false), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type BatchHours = z.infer<typeof batchHoursSchema>;
export const productionBatchSchema = z.object({ productionId: z.string(), batchNumber: z.string(), product: text });
export const workCentreSchema = z.object({ kind: z.number(), workCentre: z.string(), fromDate: z.string() });
export type WorkCentre = z.infer<typeof workCentreSchema>;

const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
export const switchOnFormSchema = z.object({ from: day("Choose the first day") });
export type SwitchOnFormValues = z.infer<typeof switchOnFormSchema>;
/** A bank account is needed once the company has one, and what moved on it when it keeps another currency. */
export const confirmFormSchema = (banks: readonly DailyBank[], currencyId: string) => z.object({ paidOn: day("Choose the day the money moved"), bank: z.object({ value: z.string(), label: z.string() }).nullable(), bankAmount: z.union([z.number(), z.nan()]).nullable() }).superRefine((values, context) => {
  if (banks.length && !values.bank) context.addIssue({ code: "custom", path: ["bank"], message: "Choose the bank account" });
  if (otherCurrency(banks, values.bank?.value, currencyId) && !(values.bankAmount && values.bankAmount > 0)) context.addIssue({ code: "custom", path: ["bankAmount"], message: "Enter what moved on the account" });
});
export type ConfirmFormValues = z.infer<ReturnType<typeof confirmFormSchema>>;
export const otherCurrency = (banks: readonly DailyBank[], bank: string | undefined, currencyId: string) => { const found = banks.find((item) => item.id === bank); return found !== undefined && found.currencyId !== currencyId; };
export const hoursFormSchema = z.object({ batch: chosen("Choose a batch"), centre: chosen("Choose a work centre"), hours: z.number({ error: "Enter the hours" }).positive("Enter the hours"), date: day("Choose the day") });
export type HoursFormValues = z.infer<typeof hoursFormSchema>;
