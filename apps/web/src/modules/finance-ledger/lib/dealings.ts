import { z } from "zod";
import { chosen, ledgerKeys, ledgerRoot } from "./ledger";

// The numbers are the server's.
export const dealingKind = { goods: 0, services: 1, loan: 2, interest: 3, paidOnBehalf: 4, dividend: 5, payment: 6, setOff: 7 } as const;
const kindNames = ["Goods", "Services", "Loan", "Interest", "Cost paid for the other company", "Dividend", "Payment", "Set-off"] as const;
export const dealingKinds = kindNames.map((label, value) => ({ value: String(value), label }));
const kindNumbers = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export const kindNumber = (value: string | undefined) => kindNumbers.find((item) => String(item) === value);
export const kindLabel = (kind: number) => kindNames[kind] ?? "Other";
export const settles = (kind: number | undefined) => kind === dealingKind.payment || kind === dealingKind.setOff;
export const dealingStatus = { waiting: 0, sent: 1, accepted: 2, disputed: 3, withdrawn: 4, cancelled: 5 } as const;
export const priceBases = [{ value: "1", label: "At cost" }, { value: "2", label: "Cost plus a margin" }, { value: "3", label: "Market price" }] as const;
export const priceBasisLabel = (basis: number) => priceBases.find((item) => item.value === String(basis))?.label ?? null;
export const basisNumber = (value: string | undefined) => ([1, 2, 3] as const).find((item) => String(item) === value) ?? 0;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const list = <T extends z.ZodType>(item: T) => item.array().nullish().transform((value) => value ?? []);
const currency = z.object({ id: z.string(), name: text, symbol: text });
export const partnerSchema = z.object({ companyId: z.string(), name: z.string() });
export const dealingSummarySchema = z.object({ id: z.string(), number: z.number(), kind: z.number(), date: z.string(), dueDate: text, isClaim: z.boolean(), otherCompany: z.string(), otherCompanyId: z.string(), document: text, description: z.string(), currency,
  amount: z.number(), open: z.number(), status: z.number(), preparedHere: z.boolean(), cancelWaitsHere: z.boolean().nullish().transform((value) => value ?? null), createdById: z.string(), version: z.number() });
export type DealingSummary = z.infer<typeof dealingSummarySchema>;
export const dealingSchema = dealingSummarySchema.extend({ priceBasis: z.number(), agreement: text, costAccount: text, createdBy: text, approvedBy: text, acceptedBy: text, remark: text, answer: text, cancelDate: text, cancelReason: text, cancelAskedBy: text, cancelAskedById: text, cancelAcceptedBy: text,
  lots: list(z.object({ number: z.string(), itemName: z.string(), unit: z.string(), quantity: z.number(), amount: z.number() })),
  parts: list(z.object({ dealingId: z.string(), number: z.number(), kind: z.number(), isClaim: z.boolean(), date: z.string(), amount: z.number() })),
  entries: list(z.object({ id: z.string(), number: maybeNumber, status: z.number() })) });
export type Dealing = z.infer<typeof dealingSchema>;
export const dealingStockSchema = z.object({ lotId: z.string(), number: z.string(), itemName: z.string(), unit: z.string(), quantity: z.number() });

/** The reference both companies see. */
export const dealingName = (number: number) => `IC-${String(number).padStart(4, "0")}`;
export const dealingPath = (company: string, id: string) => `${ledgerRoot}/group-dealings/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

/** Where a dealing stands, in words for the company that looks at it. */
export function dealingState(item: Pick<DealingSummary, "status" | "preparedHere" | "cancelWaitsHere">): string {
  if (item.cancelWaitsHere !== null) return item.cancelWaitsHere ? "Cancellation waits for you" : "Cancellation asked for";
  if (item.status === dealingStatus.sent) return item.preparedHere ? "With the other company" : "Waits for you to accept";
  if (item.status === dealingStatus.disputed) return item.preparedHere ? "Disputed, answer it" : "Disputed";
  return ["Awaiting approval", "", "Accepted", "", "Withdrawn", "Cancelled"][item.status] ?? "Unknown";
}
/** What the amount means for this company. */
export const directionLabel = (item: Pick<DealingSummary, "isClaim" | "kind">) => item.kind === dealingKind.setOff ? "Set off with" : item.kind === dealingKind.payment ? item.isClaim ? "Received from" : "Paid to" : item.isClaim ? "Owed by" : "Owed to";

export type DealingStep = "approve" | "accept" | "dispute" | "answer" | "withdraw" | "cancel" | "agree" | "refuse";
export const stepInfo: Readonly<Record<DealingStep, { label: string; key: string; destructive?: boolean }>> = {
  approve: { label: "Approve and send", key: ledgerKeys.approveDealing }, accept: { label: "Accept", key: ledgerKeys.acceptDealing }, dispute: { label: "Dispute", key: ledgerKeys.disputeDealing }, answer: { label: "Answer and send again", key: ledgerKeys.createDealing },
  withdraw: { label: "Withdraw", key: ledgerKeys.withdrawDealing, destructive: true }, cancel: { label: "Ask to cancel", key: ledgerKeys.askCancellation, destructive: true },
  agree: { label: "Agree to cancel", key: ledgerKeys.answerCancellation, destructive: true }, refuse: { label: "Keep the dealing", key: ledgerKeys.answerCancellation },
};
/** The steps this company can take now. The server decides again; this only offers what can work. */
export function dealingSteps(item: DealingSummary & { cancelAskedById?: string | null }, me: string | undefined): DealingStep[] {
  const mine = item.createdById === me;
  switch (item.status) {
    case dealingStatus.waiting: return item.preparedHere ? ["approve", "withdraw"] : [];
    case dealingStatus.sent: return item.preparedHere ? ["withdraw"] : mine ? ["dispute"] : ["accept", "dispute"];
    case dealingStatus.disputed: return item.preparedHere ? ["answer", "withdraw"] : [];
    case dealingStatus.accepted: return item.cancelWaitsHere === null ? ["cancel"] : item.cancelWaitsHere ? item.cancelAskedById === me ? ["refuse"] : ["agree", "refuse"] : [];
    default: return [];
  }
}

// ---- The form ----
const option = z.object({ value: z.string(), label: z.string() });
const lot = z.object({ lot: chosen("Choose a batch"), quantity: z.number({ message: "Enter the quantity" }).refine((value) => value > 0, "Enter a quantity above zero"), amount: z.number({ message: "Enter the price" }).refine((value) => value > 0, "Enter a price above zero") });
const part = z.object({ dealingId: z.string(), number: z.number(), open: z.number(), isClaim: z.boolean(), amount: z.number().nullable() });
export const dealingFormSchema = z.object({ kind: chosen("Choose what it is"), other: chosen("Choose the other company"), claim: z.enum(["yes", "no"]), date: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the date"), dueDate: z.date().nullable(),
  document: z.string().trim().max(100, "Keep this within 100 characters"), description: z.string().trim().min(1, "Say what it is about").max(400, "Keep this within 400 characters"), currency: chosen("Choose the currency"), amount: z.number().nullable(),
  priceBasis: option.nullable(), agreement: z.string().trim().max(300, "Keep this within 300 characters"), costAccount: option.nullable(), lots: z.array(lot), parts: z.array(part) }).superRefine((value, context) => {
  const kind = kindNumber(value.kind?.value); const wrong = (path: (string | number)[], message: string) => context.addIssue({ code: "custom", path, message });
  if (kind === dealingKind.goods) { if (!value.priceBasis) wrong(["priceBasis"], "Say how the price was set"); if (!value.lots.length) wrong(["lots"], "Add at least one batch"); }
  else if (settles(kind)) {
    value.parts.forEach((item, index) => { if (item.amount !== null && !(item.amount >= 0 && item.amount <= item.open)) wrong(["parts", index, "amount"], "At most what is open"); });
    if (!value.parts.some((item) => (item.amount ?? 0) > 0)) wrong(["parts"], "Enter how much of at least one dealing is settled");
    else if (kind === dealingKind.setOff && partsTotal(value.parts, true) !== partsTotal(value.parts, false)) wrong(["parts"], "A set-off takes the same amount from both sides");
    if (kind === dealingKind.setOff && !value.agreement) wrong(["agreement"], "Name the agreement that allows it");
  } else if (!((value.amount ?? 0) > 0)) wrong(["amount"], "Enter an amount above zero");
  if (kind === dealingKind.paidOnBehalf && value.claim === "no" && !value.costAccount) wrong(["costAccount"], "Choose the cost account it belongs to");
  if (value.dueDate && value.date && value.dueDate < value.date) wrong(["dueDate"], "Not before the date");
});
export type DealingFormValues = z.infer<typeof dealingFormSchema>;
export type DealingPartValues = DealingFormValues["parts"][number];
export const partsTotal = (parts: readonly DealingPartValues[], claim: boolean) => Number(parts.filter((item) => item.isClaim === claim).reduce((sum, item) => sum + (Number.isFinite(item.amount) ? item.amount ?? 0 : 0), 0).toFixed(10));
/** Who is owed, in the words of the chosen kind. Goods are prepared by the seller, and a set-off has no direction. */
export function claimOptions(kind: number | undefined): readonly { value: "yes" | "no"; label: string }[] {
  const [yes, no] = kind === dealingKind.payment ? ["This company receives it", "This company pays it"] : kind === dealingKind.dividend ? ["This company, the parent, receives it", "This company declares it"] : kind === dealingKind.loan ? ["This company lends", "This company borrows"]
    : kind === dealingKind.paidOnBehalf ? ["This company paid it", "The other company paid it"] : kind === dealingKind.interest ? ["This company earns it", "This company owes it"] : ["This company did the work", "The other company did the work"];
  return [{ value: "yes", label: yes ?? "" }, { value: "no", label: no ?? "" }];
}
