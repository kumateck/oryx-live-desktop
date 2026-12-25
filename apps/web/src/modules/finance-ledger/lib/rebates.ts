import { z } from "zod";
import { formatMoney } from "@/shared/procurement/price";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { chosen, dateText, dayInBooks, decision, ledgerRoot, type LedgerCompany } from "./ledger";
import { addressDay } from "./statements";

// The numbers are the server's.
export const measure = { quantity: 0, value: 1 } as const;
export const reward = { percentage: 0, perUnit: 1 } as const;
export const scope = { all: 0, above: 1 } as const;
export const changeKind = { expected: 0, difference: 1 } as const;
export const lateKind = { notClaimed: 0, notCredited: 1 } as const;
export const measures = [{ value: "0", label: "The quantity bought" }, { value: "1", label: "The value bought" }] as const;
export const rewards = [{ value: "0", label: "A percentage of the purchases" }, { value: "1", label: "An amount for each unit bought" }] as const;
export const scopes = [{ value: "0", label: "All purchases of the period" }, { value: "1", label: "Only the part above the step" }] as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const entryLink = z.object({ id: z.string(), number: maybeNumber, status: z.number() });
const maybeEntry = entryLink.nullish().transform((value) => value ?? null);
export type RebateEntry = z.infer<typeof entryLink>;

export const rebateRowSchema = z.object({ id: z.string(), name: z.string(), reference: text, supplier: z.string(), startDate: z.string(), lastDay: z.string(), currency, status: z.number(), ended: z.boolean(), earned: z.number(), recorded: z.number(), claimed: z.number(), changeWaiting: z.boolean() });
export type RebateRow = z.infer<typeof rebateRowSchema>;
export const lateRebateSchema = z.object({ kind: z.number(), agreementId: z.string(), agreement: z.string(), supplier: z.string(), document: text, dueDate: z.string(), daysLate: z.number(), currency, amount: z.number() });
export type LateRebate = z.infer<typeof lateRebateSchema>;
const proofLine = z.object({ rebates: z.number(), withoutAgreement: z.number(), ledger: z.number() });
export type RebateProofLine = z.infer<typeof proofLine>;
export const rebateProofSchema = z.object({ agrees: z.boolean(), currency, recorded: proofLine, claims: proofLine });

const progress = z.object({ asOf: z.string(), counted: z.number(), countedValue: z.number(), received: z.number(), waitingForQuality: z.number(), rejected: z.number(), earned: z.number(),
  steps: z.object({ from: z.number(), needed: z.number(), reward: z.number(), reached: z.boolean() }).array(),
  next: z.object({ needed: z.number(), missing: z.number(), reward: z.number(), rebate: z.number(), forecast: z.boolean() }).nullish().transform((value) => value ?? null),
  forecastTotal: z.number(), forecastRebate: z.number(), recordedTotal: z.number(), recorded: z.number(), claimable: z.number(), claimedTotal: z.number(), claimsOpen: z.number(), claimBy: z.string(), problem: text });
const change = z.object({ id: z.string(), kind: z.number(), claim: text, date: z.string(), counted: z.number(), expectedTotal: maybeNumber, total: z.number(), amount: z.number(), reason: text, status: z.number(), createdById: z.string(), ownMayApprove: z.boolean().default(false), createdBy: text, decidedBy: text, decisionReason: text, reversed: z.boolean(),
  entries: entryLink.array(), places: z.object({ place: z.number(), value: z.number() }).array() });
export type RebateChange = z.infer<typeof change>;
const claim = z.object({ id: z.string(), document: z.string(), date: z.string(), dueDate: z.string(), amount: z.number(), extra: z.number(), credited: z.number(), writtenOff: z.number(), open: z.number(), daysLate: z.number(), note: text, createdBy: text, reversed: z.boolean(), entry: maybeEntry,
  credits: z.object({ id: z.string(), date: z.string(), document: z.string(), amount: z.number(), createdBy: text, reversed: z.boolean(), entry: maybeEntry }).array() });
export type RebateClaim = z.infer<typeof claim>;
export const rebateSchema = z.object({ id: z.string(), name: z.string(), reference: text, partyId: z.string(), supplier: z.string(), startDate: z.string(), endDate: z.string(), currency, items: z.object({ key: z.string(), name: z.string() }).array(), unit: text,
  measure: z.number(), reward: z.number(), scope: z.number(), growthBase: maybeNumber, claimDays: z.number(), creditDays: z.number(), notes: text, status: z.number(), createdById: z.string(), ownMayApprove: z.boolean().default(false), createdBy: text, decidedBy: text, decisionReason: text,
  endedOn: text, endedBy: text, endReason: text, progress, changes: change.array(), claims: claim.array() });
export type Rebate = z.infer<typeof rebateSchema>;
export const rebatePurchaseSchema = z.object({ batchId: z.string(), batch: z.string(), item: z.string(), unit: z.string(), date: z.string(), reference: text, entry: maybeEntry, received: z.number(), waitingForQuality: z.number(), rejected: z.number(), counted: z.number(), value: z.number(), recorded: z.number(), problem: text });
export type RebatePurchase = z.infer<typeof rebatePurchaseSchema>;
export const accrualPreviewSchema = z.object({ counted: z.number(), total: z.number(), recordedBefore: z.number(), amount: z.number(), batches: z.number() });
export const earlierPurchasesSchema = z.object({ from: z.string(), to: z.string(), quantity: maybeNumber, value: z.number(), problem: text });
export const rebateItemsSchema = z.object({ key: z.string(), name: z.string(), unit: z.string() }).array();
export const rebateSuppliersSchema = z.object({ id: z.string(), name: z.string() }).array();

// ---- Words ----

/** The server worked the figure out, so a quantity shows at most four decimals. */
const quantity = (amount: number, unit: string | null) => `${formatQuantityNumber(amount, "calculated")} ${unit ?? ""}`.trim();
/** An amount in what the steps are counted in: the unit, or the currency. */
export const sized = (rebate: Pick<Rebate, "measure" | "unit" | "currency">, amount: number) => rebate.measure === measure.value ? formatMoney(amount, rebate.currency.symbol) : quantity(amount, rebate.unit);
export const rewardText = (rebate: Pick<Rebate, "reward" | "unit" | "currency">, amount: number) => rebate.reward === reward.percentage ? `${formatQuantityNumber(amount, "entered")}%` : `${rebate.currency.symbol ?? ""} ${formatQuantityNumber(amount, "entered")} for each ${rebate.unit ?? "unit"}`.trim();
export const scopeText = (rebate: Pick<Rebate, "scope">) => rebate.scope === scope.all ? "A step reached counts for all purchases of the period." : "A step counts only for the part above it.";
export const lastDay = (rebate: Pick<Rebate, "endedOn" | "endDate">) => rebate.endedOn ?? rebate.endDate;
export const agreementStatus = (rebate: Pick<Rebate, "status"> & { ended: boolean }) => rebate.status === decision.approved ? rebate.ended ? "Ended early" : "Approved" : rebate.status === decision.rejected ? "Rejected" : "Awaiting approval";
export const changeTitle = (item: Pick<RebateChange, "kind" | "claim" | "amount">) => item.kind === changeKind.expected ? "Rebate recorded" : `${item.amount < 0 ? "Written off" : "More given"} on ${item.claim ?? "a claim"}`;
export const claimState = (item: Pick<RebateClaim, "open" | "daysLate" | "reversed">) => item.reversed ? "Reversed" : item.open === 0 ? "Settled" : item.daysLate ? `${item.daysLate} ${item.daysLate === 1 ? "day" : "days"} late` : "Open";
export const proofAdds = (line: RebateProofLine) => Number((line.rebates + line.withoutAgreement).toFixed(6));

// ---- Address ----

export const rebateViews = [{ view: "all", label: "All", status: null }, { view: "waiting", label: "Awaiting approval", status: decision.waiting }, { view: "approved", label: "Approved", status: decision.approved }, { view: "rejected", label: "Rejected", status: decision.rejected }, { view: "late", label: "Late", status: null }] as const;
export type RebateView = (typeof rebateViews)[number];
export const rebateParts = [{ part: "claims", label: "Claims" }, { part: "recorded", label: "Recorded rebate" }, { part: "purchases", label: "Purchases" }] as const;
export type RebatePart = (typeof rebateParts)[number]["part"];
export const rebateDay = (params: URLSearchParams, company: LedgerCompany, today = new Date()) => addressDay(params.get("asOf")) ?? dateText(dayInBooks(company, today));
export const rebatePath = (id: string, company: string, more: Record<string, string> = {}) => `${ledgerRoot}/rebates/${encodeURIComponent(id)}?${new URLSearchParams({ company, ...more }).toString()}`;

// ---- Forms ----

const option = z.object({ value: z.string(), label: z.string() });
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
const days = z.number({ message: "Enter the number of days" }).int("Enter whole days").min(0, "Enter 0 to 365 days").max(365, "Enter 0 to 365 days");
const amount = z.number({ message: "Enter the amount" }).positive("Enter an amount above zero");
/** An empty number box gives NaN; for a figure that may be left out that means none. */
const maybeAmount = z.number().or(z.nan()).nullable().transform((value) => value === null || Number.isNaN(value) ? null : value);
const stepForm = z.object({ from: z.number().nullable(), reward: z.number().nullable() });

export const rebateFormSchema = z.object({
  supplier: chosen("Choose the supplier"), name: words("Name the agreement", 200), reference: words("Enter the number of the signed agreement or letter", 100), startDate: day("Choose the first day"), endDate: day("Choose the last day"),
  currency: chosen("Choose the currency"), items: option.array().max(200, "Choose at most 200 items"), measure: chosen("Choose what the steps count"), reward: chosen("Choose what a step gives"), scope: chosen("Choose what a step counts for"),
  growthBase: maybeAmount.refine((value) => value === null || value > 0, "Enter an amount above zero, or leave it empty"), steps: stepForm.array().min(1, "Enter at least one step").max(10, "Enter at most 10 steps"),
  claimDays: days, creditDays: days, notes: z.string().trim().max(1000, "Keep this within 1000 characters"),
}).superRefine((value, context) => {
  const wrong = (path: (string | number)[], message: string) => context.addIssue({ code: "custom", path, message });
  if (value.startDate && value.endDate && value.endDate < value.startDate) wrong(["endDate"], "Choose a day after the first day");
  if (countsQuantity(value) && !value.items.length) wrong(["items"], "Choose the items, because a quantity needs one unit");
  value.steps.forEach((step, index) => {
    const before = value.steps[index - 1]?.from ?? null;
    if (step.from === null || step.from < 0) wrong(["steps", index, "from"], "Say where the step starts, from zero");
    else if (before !== null && step.from <= before) wrong(["steps", index, "from"], "Start above the step before it");
    if (step.reward === null || step.reward <= 0) wrong(["steps", index, "reward"], "Enter the rebate, above zero");
    else if (value.reward?.value === "0" && step.reward >= 100) wrong(["steps", index, "reward"], "Enter less than 100%");
  });
});
export type RebateFormInput = z.input<typeof rebateFormSchema>;
export type RebateFormValues = z.output<typeof rebateFormSchema>;
export const countsQuantity = (value: Pick<RebateFormInput, "measure" | "reward">) => value.measure?.value === "0" || value.reward?.value === "1";
export const emptyStep: RebateFormInput["steps"][number] = { from: null, reward: null };

export const recordFormSchema = z.object({ date: day("Choose the day"), expected: maybeAmount.refine((value) => value === null || value > 0, "Enter an amount above zero, or leave it empty"), reason: z.string().trim().max(500, "Keep this within 500 characters") })
  .refine((value) => value.expected === null || value.reason !== "", { path: ["reason"], message: "Say why the period will reach this" });
export type RecordFormInput = z.input<typeof recordFormSchema>;
export type RecordFormValues = z.output<typeof recordFormSchema>;
export const claimFormSchema = z.object({ date: day("Choose the day"), amount, note: z.string().trim().max(500, "Keep this within 500 characters") });
export type ClaimFormValues = z.infer<typeof claimFormSchema>;
export const creditFormSchema = z.object({ date: day("Choose the day"), document: words("Enter the number on the credit note", 100), amount });
export type CreditFormValues = z.infer<typeof creditFormSchema>;
export const differenceFormSchema = z.object({ less: z.enum(["less", "more"]), date: day("Choose the day"), amount, reason: words("Give the reason", 500) });
export type DifferenceFormValues = z.infer<typeof differenceFormSchema>;
export const endFormSchema = z.object({ lastDay: day("Choose the last day that counts"), reason: words("Give the reason", 500) });
export type EndFormValues = z.infer<typeof endFormSchema>;

