import { z } from "zod";
import type { RuleValues } from "./asset-rules";
import { blank, given } from "./asset-forms";
import { entryLinkSchema, optionSchema } from "./assets";
import { dateText, ledgerKeys as k, ledgerRoot } from "./ledger";

// The numbers are the server's.
export const leaseStatus = { waiting: 0, active: 1, ended: 2, refused: 3 } as const;
export const leaseStatuses = [{ value: "1", label: "Running" }, { value: "0", label: "Awaiting approval" }, { value: "2", label: "Ended" }, { value: "3", label: "Rejected" }] as const;
export const leaseStatusLabel = (status: number) => leaseStatuses.find((item) => item.value === String(status))?.label ?? "Other";
/** What the company allows today. The server checks it again for the day the lease starts. */
export const exemptionsFor = (rules: RuleValues | null) => [{ value: "0", label: "On the balance sheet" }, ...(rules?.shortMonths === 0 ? [] : [{ value: "1", label: `Short: at most ${rules?.shortMonths ?? 12} months, no option to buy` }]), { value: "2", label: "Low value, such as a printer" }];
export const exemptionLabel = (value: number) => ["On the balance sheet", "Short lease", "Low value"][value] ?? "Other";
export const leaseChangeLabel = (kind: number) => ["Payment", "Contract changed", "Ended early"][kind] ?? "Other";
export const bandLabel = (band: number) => ["Within one year", "One to two years", "Two to five years", "After five years"][band] ?? "Other";
export const leasePath = (id: string, company: string) => `${ledgerRoot}/leases/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => item.array().nullish().transform((value) => value ?? []);
const payment = z.object({ date: z.string(), amount: z.number() });
export type LeasePayment = z.infer<typeof payment>;
const scheduleRow = z.object({ date: z.string(), opening: z.number(), interest: z.number(), payment: z.number(), closing: z.number() });
export type LeaseScheduleRow = z.infer<typeof scheduleRow>;
export const leasePreviewSchema = z.object({ liability: z.number(), interest: z.number(), payments: z.number(), rows: list(scheduleRow) });
export type LeasePreview = z.infer<typeof leasePreviewSchema>;
export const leaseRowSchema = z.object({ id: z.string(), number: z.string(), name: z.string(), lessor: z.string(), currency: optionSchema, startsOn: z.string(), endsOn: z.string(), exemption: z.number(), status: z.number(), amount: z.number(), value: z.number(), assetValue: z.number(), waiting: z.boolean() });
export type LeaseRow = z.infer<typeof leaseRowSchema>;
export const leaseChangeSchema = z.object({ id: z.string(), leaseId: z.string(), leaseNumber: z.string(), leaseName: z.string(), kind: z.number(), date: z.string(), reason: z.string(), amount: z.number(), yearRate: maybeNumber, endsOn: text, payments: list(payment), givenBack: z.number(), currency: optionSchema, status: z.number(), entry: entryLinkSchema,
  createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type LeaseChange = z.infer<typeof leaseChangeSchema>;
const move = z.object({ entryId: z.string(), entryNumber: maybeNumber, date: z.string(), reason: z.string(), amount: z.number(), value: z.number(), interest: z.number(), exchange: z.number(), paid: z.number(), balanceAmount: z.number(), balance: z.number() });
export const leaseSchema = leaseRowSchema.extend({ ledgerCurrency: optionSchema, contract: text, class: text, factory: z.boolean(), purchaseOption: z.boolean(), startCosts: z.number(), incentive: z.number(), newValue: maybeNumber, note: text, yearRate: maybeNumber, assetId: text, assetMonths: maybeNumber, endedOn: text, schedule: list(scheduleRow), payments: list(payment), moves: list(move),
  changes: list(leaseChangeSchema), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type Lease = z.infer<typeof leaseSchema>;
export const disclosureSchema = z.object({ from: z.string(), to: z.string(), currency: optionSchema, depreciation: z.number(), interest: z.number(), shortTermRent: z.number(), lowValueRent: z.number(), exchange: z.number(), gainsAndLosses: z.number(), cashPaid: z.number(), assetsAdded: z.number(), assetValue: z.number(),
  classes: list(z.object({ class: text, depreciation: z.number(), value: z.number() })), liability: z.number(), dueWithinAYear: z.number(), dueLater: z.number(), maturity: list(z.object({ band: z.number(), amount: z.number() })), problem: text });
export type LeaseDisclosure = z.infer<typeof disclosureSchema>;

export const leaseSteps = {
  payments: { key: k.payLease, title: "Record a payment", description: "Paid from the bank on the day. Interest is worked out with the month, from what was really paid.", done: "Payment sent for approval" },
  terms: { key: k.changeLease, title: "Change the contract", description: "New payments, rate or last day, from the first day of a month. Post the interest and depreciation of the months before it first.", done: "Change sent for approval" },
  end: { key: k.endLease, title: "End early", description: "Takes the asset and the debt out of the books on the first day of a month. The difference is a gain or a loss.", done: "Request sent for approval" },
} as const;
export type LeaseStep = keyof typeof leaseSteps;
export function leaseStepsFor(lease: Pick<Lease, "status" | "exemption" | "changes">): LeaseStep[] {
  if (lease.status !== leaseStatus.active) return [];
  const waits = lease.changes.filter((item) => item.status === 0);
  if (waits.some((item) => item.kind !== 0)) return [];
  if (waits.length) return ["payments"];
  return lease.exemption === 0 ? ["payments", "terms", "end"] : ["payments", "end"];
}

const option = z.object({ value: z.string().min(1), label: z.string() });
export const rhythms = [{ value: "1", label: "Every month" }, { value: "3", label: "Every three months" }, { value: "6", label: "Every six months" }, { value: "12", label: "Every year" }] as const;
const paymentGroup = z.object({ amount: z.number({ message: "Enter the payment" }).positive("Enter an amount above zero"), first: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the first day"), every: option.nullable().refine((value): boolean => Boolean(value), "Choose how often"),
  times: z.number({ message: "Enter how many" }).int("Enter a whole number").min(1, "Enter at least one").max(1200, "Enter at most 1,200") });
export type PaymentGroup = z.infer<typeof paymentGroup>;
export const emptyGroup = (first: Date | null): PaymentGroup => ({ amount: blank, first, every: { value: "1", label: "Every month" }, times: blank });

/** The same day of a later month, or its last day when that month is shorter. A payment on the last day of a month stays on the last day. */
export function monthsLater(day: Date, months: number): Date {
  const last = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const target = new Date(day.getFullYear(), day.getMonth() + months, 1); const most = last(target.getFullYear(), target.getMonth());
  const atEnd = day.getDate() === last(day.getFullYear(), day.getMonth());
  return new Date(target.getFullYear(), target.getMonth(), atEnd ? most : Math.min(day.getDate(), most));
}
/** Each payment by its day. Two on the same day are added together. */
export function paymentList(groups: readonly PaymentGroup[]): LeasePayment[] {
  const days = new Map<string, number>();
  for (const group of groups) {
    if (!group.first || !group.every || !(group.amount > 0) || !(group.times >= 1 && group.times <= 1200)) continue;
    for (let turn = 0; turn < group.times; turn++) { const day = dateText(monthsLater(group.first, turn * Number(group.every.value))); days.set(day, Number(((days.get(day) ?? 0) + group.amount).toFixed(2))); }
  }
  return [...days].sort(([left], [right]) => left.localeCompare(right)).map(([date, amount]) => ({ date, amount }));
}

const maybeAmount = z.union([z.number(), z.nan()]);
const words = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
const leaseShape = z.object({ name: z.string().trim().min(1, "Say what is leased").max(200, "Keep this within 200 characters"), lessor: z.string().trim().min(1, "Enter whose it is").max(200, "Keep this within 200 characters"), number: words(30), contract: words(100), class: option.nullable(), exemption: option.nullable(), currency: option.nullable(),
  startsOn: z.date().nullable(), endsOn: z.date().nullable(), yearRate: maybeAmount, groups: paymentGroup.array().min(1, "Enter the payments"), purchaseOption: z.boolean(), assetMonths: maybeAmount, startCosts: maybeAmount, incentive: maybeAmount, newValue: maybeAmount, factory: z.boolean(), note: words(1000) });
export type LeaseFormValues = z.infer<typeof leaseShape>;
export const leaseFormSchema = leaseShape.superRefine((values, context) => {
  const wrong = (path: keyof LeaseFormValues, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (!values.class) wrong("class", "Choose the class");
  if (!values.currency) wrong("currency", "Choose the currency of the contract");
  if (!values.exemption) wrong("exemption", "Say whether it is on the balance sheet");
  if (!values.startsOn) wrong("startsOn", "Choose the first day");
  if (!values.endsOn) wrong("endsOn", "Choose the last day");
  if (values.startsOn && values.endsOn && values.endsOn < values.startsOn) wrong("endsOn", "The last day is after the first");
  if (values.exemption?.value === "0" && !(values.yearRate > 0 && values.yearRate <= 100)) wrong("yearRate", "Enter a rate above 0 and up to 100");
  if (values.startCosts < 0) wrong("startCosts", "Enter zero or more");
  if (values.incentive < 0) wrong("incentive", "Enter zero or more");
  if (values.newValue <= 0) wrong("newValue", "Enter an amount above zero");
  if (values.assetMonths < 1) wrong("assetMonths", "Enter the life in whole months");
});
export const emptyLease = (day: Date): LeaseFormValues => ({ name: "", lessor: "", number: "", contract: "", class: null, exemption: { value: "0", label: "On the balance sheet" }, currency: null, startsOn: day, endsOn: null, yearRate: blank, groups: [emptyGroup(day)], purchaseOption: false, assetMonths: blank, startCosts: blank, incentive: blank, newValue: blank, factory: false, note: "" });
export const shareFrom = (percent: number) => Number((percent / 100).toFixed(8));
export function leaseRequest(values: LeaseFormValues, requestId: string) {
  const exempt = values.exemption?.value !== "0"; const exemption = values.exemption?.value === "1" ? 1 as const : values.exemption?.value === "2" ? 2 as const : 0 as const;
  return { requestId, number: values.number || null, name: values.name, lessor: values.lessor, contract: values.contract || null, classId: values.class?.value ?? "", factory: values.factory, currencyId: values.currency?.value ?? "", startsOn: values.startsOn ? dateText(values.startsOn) : "", endsOn: values.endsOn ? dateText(values.endsOn) : "",
    yearRate: exempt ? null : shareFrom(values.yearRate), payments: paymentList(values.groups), exemption, purchaseOption: values.purchaseOption, startCosts: exempt ? 0 : given(values.startCosts) ?? 0, incentive: exempt ? 0 : given(values.incentive) ?? 0, newValue: exemption === 2 ? given(values.newValue) : null, assetMonths: exempt || !values.purchaseOption ? null : given(values.assetMonths), note: values.note || null };
}

const changeShape = z.object({ date: z.date().nullable(), reason: z.string().trim().min(1, "Say why").max(500, "Keep this within 500 characters"), amount: maybeAmount, yearRate: maybeAmount, endsOn: z.date().nullable(), groups: paymentGroup.array(), givenBack: maybeAmount });
export type LeaseChangeFormValues = z.infer<typeof changeShape>;
export const leaseChangeSchemaFor = (step: LeaseStep) => changeShape.superRefine((values, context) => {
  const wrong = (path: keyof LeaseChangeFormValues, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (!values.date) wrong("date", "Choose the day");
  else if (step !== "payments" && values.date.getDate() !== 1) wrong("date", "Choose the first day of a month");
  if (step === "payments" && !(values.amount > 0)) wrong("amount", "Enter what was paid");
  if (step === "end" && values.amount < 0) wrong("amount", "Enter zero or more");
  if (step !== "terms") return;
  if (!(values.yearRate > 0 && values.yearRate <= 100)) wrong("yearRate", "Enter a rate above 0 and up to 100");
  if (!values.endsOn) wrong("endsOn", "Choose the last day");
  if (values.groups.length === 0) wrong("groups", "Enter the payments");
  if (values.givenBack < 0 || values.givenBack >= 100) wrong("givenBack", "Enter from 0 to below 100");
});
