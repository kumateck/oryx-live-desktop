import { z } from "zod";
import { chosen, dateText } from "./ledger";
import { fundingKind, plan } from "./funding";

// An emptied number box gives "not a number". It counts as nothing entered.
const number = z.number().or(z.nan()).nullish();
const entered = (value: number | null | undefined): value is number => typeof value === "number" && Number.isFinite(value);
export const amountOf = (value: number | null | undefined) => entered(value) ? value : 0;
const option = z.object({ value: z.string(), label: z.string() });
const choice = option.nullable();
const above = (message: string) => number.refine((value) => entered(value) && value > 0, message);
const fromZero = number.refine((value) => !entered(value) || value >= 0, "Enter zero or more");
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
const must = (message: string, most: number) => words(most).min(1, message);
const list = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const listField = z.string().refine((value) => list(value).length <= 30, "List at most 30").refine((value) => list(value).every((line) => line.length <= 200), "Keep each line within 200 characters");
export const linesOf = list;
export const picked = <const T extends number>(value: string | undefined, numbers: readonly T[], fallback: T): T => numbers.find((item) => String(item) === value) ?? fallback;
export const dateOrNull = (value: Date | null | undefined) => value ? dateText(value) : null;

const instalments = z.array(z.object({ dueOn: z.date().nullable(), principal: number }));
const termFields = { amount: above("Enter an amount above zero"), endDate: day("Choose the last day"), rate: fromZero, referenceRate: words(100), tolerancePercent: fromZero, latestShipmentOn: z.date().nullable(), onDemand: z.boolean(), instalments };
type Rows = z.infer<typeof instalments>;
function checkPlan(rows: Rows, amount: number | null | undefined, context: z.core.$RefinementCtx) {
  if (!rows.length || rows.some((row) => !row.dueOn || !entered(row.principal) || row.principal <= 0)) context.addIssue({ code: "custom", path: ["instalments"], message: "Give each repayment a day and an amount above zero" });
  else if (Math.abs(rows.reduce((sum, row) => sum + amountOf(row.principal), 0) - amountOf(amount)) > 0.000001) context.addIssue({ code: "custom", path: ["instalments"], message: "The repayments must add up to the amount" });
}
export const planRows = (rows: Rows) => rows.flatMap((row) => row.dueOn ? [{ dueOn: dateText(row.dueOn), principal: amountOf(row.principal) }] : []);

export const fundingFormSchema = z.object({
  kind: chosen("Choose what to add"), number: must("Give it a number", 100), bankReference: words(100), purpose: must("Say what it is for", 300), facility: choice, bank: choice, beneficiary: choice, currency: choice, startDate: day("Choose the first day"),
  dayBasis: choice, plan: choice, repayEveryMonths: number, interestEveryMonths: number, firstRepaymentOn: z.date().nullable(), pays: choice, variable: z.boolean(), revolving: z.boolean(), relatedParty: z.boolean(), deferredDays: number, marginPercent: fromZero, replyDays: number,
  papers: listField, guarantee: choice, orders: z.array(option), security: words(1000), ...termFields,
}).superRefine((value, context) => {
  const kind = Number(value.kind?.value ?? -1); const loan = kind === fundingKind.loan || kind === fundingKind.tradeLoan;
  const say = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (!value.facility && !value.bank) say("bank", "Choose the bank or lender, or a facility");
  if (!value.facility && !value.currency) say("currency", "Choose the currency");
  if (value.startDate && value.endDate && value.endDate <= value.startDate) say("endDate", "It must end after it starts");
  if (loan && !value.revolving && Number(value.plan?.value) === plan.byHand) checkPlan(value.instalments, value.amount, context);
  if (loan && value.variable && !value.referenceRate) say("referenceRate", "Name the reference rate and the bank's margin");
  if (!loan && kind >= 0 && !value.beneficiary && !value.orders.length) say("beneficiary", kind === fundingKind.guarantee ? "Choose who it is in favour of" : "Choose the supplier, or a purchase order");
  if (kind === fundingKind.guarantee && !value.guarantee) say("guarantee", "Choose the kind of guarantee");
});
export type FundingFormValues = z.infer<typeof fundingFormSchema>;

export const termsFormSchema = (loan: boolean, byHand: boolean, variable: boolean) => z.object({ fromDate: day("Choose the first day of the new terms"), reason: must("Give the reason", 500), ...termFields }).superRefine((value, context) => {
  if (byHand) checkPlan(value.instalments, value.amount, context);
  if (loan && variable && !value.referenceRate) context.addIssue({ code: "custom", path: ["referenceRate"], message: "Name the reference rate and the bank's margin" });
  if (value.fromDate && value.endDate && value.endDate <= value.fromDate) context.addIssue({ code: "custom", path: ["endDate"], message: "It must end after the new terms start" });
});
export type TermsFormValues = z.infer<ReturnType<typeof termsFormSchema>>;

export const bankSteps = ["draw", "repay", "fee", "margin", "margin-return", "papers", "call"] as const;
export type BankStep = (typeof bankSteps)[number];
/** One form for everything a bank's advice tells: the day, its number, the amounts, and what moved when the account is in another currency. */
export const bankStepSchema = (step: BankStep) => z.object({
  date: day("Choose the day on the bank's advice"), reference: must("Give the number of the bank's advice", 100), note: words(500), bankCurrency: choice, bankAmount: number, confirmInterest: z.boolean(), confirmRate: z.boolean(),
  amount: step === "repay" || step === "papers" ? number : above("Enter an amount above zero"), interest: fromZero, charge: fromZero, early: z.boolean(), closes: z.boolean(), feeKept: fromZero, spreadFee: z.boolean(), supplier: choice, use: choice, fromMargin: fromZero, loan: choice, fromLoan: fromZero,
}).superRefine((value, context) => {
  const say = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (step === "repay" && amountOf(value.amount) + amountOf(value.interest) + amountOf(value.charge) <= 0) say("amount", "Enter what the bank took");
  if (value.bankCurrency && !(amountOf(value.bankAmount) > 0)) say("bankAmount", "Enter what moved on the bank account");
  if (!value.bankCurrency && amountOf(value.bankAmount) > 0) say("bankCurrency", "Choose the currency of the bank account");
  if (step === "papers" && amountOf(value.fromLoan) > 0 && !value.loan) say("loan", "Choose the loan");
});
export type BankStepValues = z.infer<ReturnType<typeof bankStepSchema>>;

export const progressFormSchema = z.object({ date: day("Choose the day"), reference: words(100) });
export type ProgressFormValues = z.infer<typeof progressFormSchema>;
export const issueFormSchema = progressFormSchema.extend({ reference: must("Give the number of the bank", 100) });
export const closeFormSchema = z.object({ date: day("Choose the day it ended"), evidence: must("Name the bank's letter, or give the reason", 200) });
export type CloseFormValues = z.infer<typeof closeFormSchema>;
export const dayFormSchema = z.object({ date: day("Choose the day") });
export type DayFormValues = z.infer<typeof dayFormSchema>;
export const papersFormSchema = z.object({ reference: must("Give the number of the bank's advice", 100), receivedOn: day("Choose the day they arrived"), amount: above("Enter an amount above zero"), shipment: choice, differences: listField });
export type PapersFormValues = z.infer<typeof papersFormSchema>;
export const answerFormSchema = (refusing: boolean, differs: boolean) => z.object({ date: day("Choose the day of the answer"), dueOn: refusing ? z.date().nullable() : day("Choose the day the bank must be paid"), reason: refusing || differs ? must("Give the reason", 500) : words(500) });
export type AnswerFormValues = z.infer<ReturnType<typeof answerFormSchema>>;

const facilityLimit = { limit: above("Enter a limit above zero"), fromDate: day("Choose the first day"), expiresOn: day("Choose the last day") };
export const facilityFormSchema = z.object({ name: must("Name the facility", 200), reference: words(100), bank: chosen("Choose the bank or lender"), currency: chosen("Choose the currency"), warnAtPercent: z.number({ message: "Enter a percentage" }).min(1, "Enter 1 to 100").max(100, "Enter 1 to 100"), security: words(1000), ...facilityLimit });
export type FacilityFormValues = z.infer<typeof facilityFormSchema>;
export const limitFormSchema = z.object({ ...facilityLimit, reason: must("Give the reason", 500) });
export type LimitFormValues = z.infer<typeof limitFormSchema>;

export const covenantFormSchema = z.object({ name: must("Name the promise", 200), about: chosen("Choose the facility or the loan"), measure: chosen("Choose the figure"), side: chosen("Choose whether it is the least or the most"), limit: z.number({ message: "Enter the limit" }),
  warnWithinPercent: z.number({ message: "Enter a percentage" }).min(0, "Enter 0 to 100").max(100, "Enter 0 to 100"), firstTestOn: day("Choose the first test day"), everyMonths: z.number({ message: "Enter the months, or 0 for one test" }).int("Enter whole months").min(0, "Enter 0 to 60").max(60, "Enter 0 to 60"), owner: chosen("Choose who looks after it") });
export type CovenantFormValues = z.infer<typeof covenantFormSchema>;
export const fundingSettingsFormSchema = z.object({ dueSoonDays: z.number({ message: "Enter the number of days" }).int("Enter whole days").min(1, "Enter 1 to 366").max(366, "Enter 1 to 366"), interestCheckPercent: z.number({ message: "Enter a percentage" }).min(0, "Enter 0 to 100").max(100, "Enter 0 to 100"),
  rateCheckPercent: z.number({ message: "Enter a percentage" }).min(0, "Enter 0 to 100").max(100, "Enter 0 to 100"), reason: must("Give the reason", 500) });
export type FundingSettingsFormValues = z.infer<typeof fundingSettingsFormSchema>;
