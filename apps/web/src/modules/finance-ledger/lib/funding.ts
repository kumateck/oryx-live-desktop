import { z } from "zod";
import { decision, ledgerAudit, ledgerKeys as k, ledgerRoot } from "./ledger";

// Loans, letters of credit, collections, guarantees and the facilities behind them. The numbers are the server's.
export const fundingKind = { loan: 0, tradeLoan: 1, letterOfCredit: 2, collection: 3, guarantee: 4 } as const;
const kindLabels = ["Loan", "Trade loan", "Letter of credit", "Import collection", "Guarantee"] as const;
export const kindLabel = (kind: number | null) => kindLabels[kind ?? -1] ?? "Other";
export const fundingStatus = { waiting: 0, approved: 1, applied: 2, issued: 3, closed: 4, rejected: 5, cancelled: 6 } as const;
const statusLabels = ["Awaiting approval", "Approved", "Sent to the bank", "Issued", "Closed", "Rejected", "Cancelled"] as const;
export const fundingStatusLabel = (status: number) => statusLabels[status] ?? "Other";
export const isRunning = (status: number) => status === fundingStatus.approved || status === fundingStatus.applied || status === fundingStatus.issued;

/** What sets the three registers apart: their words, their keys and which kinds they hold. */
export const registers = {
  loans: { group: "loans", path: "loans", one: "loan", title: "Loans", description: "What the company borrowed from banks and others, what it owes, and when it must repay.", empty: "No loans yet", open: "Owed", kinds: [fundingKind.loan, fundingKind.tradeLoan], audit: ledgerAudit.loans,
    keys: { view: k.viewLoans, create: k.createLoan, approve: k.approveLoan, reject: k.rejectLoan, editTerms: k.editLoanTerms, approveTerms: k.approveLoanTerms, rejectTerms: k.rejectLoanTerms, close: k.closeLoan, bankStep: null } },
  credits: { group: "credits", path: "trade-credits", one: "trade credit", title: "Trade credit", description: "Letters of credit and collections that pay suppliers through a bank, with the papers that come under them.", empty: "No trade credit yet", open: "Not paid yet", kinds: [fundingKind.letterOfCredit, fundingKind.collection], audit: ledgerAudit.credits,
    keys: { view: k.viewCredits, create: k.createCredit, approve: k.approveCredit, reject: k.rejectCredit, editTerms: k.editCreditTerms, approveTerms: k.approveCreditTerms, rejectTerms: k.rejectCreditTerms, close: k.closeCredit, bankStep: k.creditBankStep } },
  guarantees: { group: "guarantees", path: "guarantees", one: "guarantee", title: "Guarantees", description: "What banks promised to others for the company. Nothing is owed until one is called.", empty: "No guarantees yet", open: "Can still be called", kinds: [fundingKind.guarantee], audit: ledgerAudit.guarantees,
    keys: { view: k.viewGuarantees, create: k.createGuarantee, approve: k.approveGuarantee, reject: k.rejectGuarantee, editTerms: k.editGuaranteeTerms, approveTerms: k.approveGuaranteeTerms, rejectTerms: k.rejectGuaranteeTerms, close: k.closeGuarantee, bankStep: k.guaranteeBankStep } },
} as const;
export type Register = (typeof registers)[keyof typeof registers];
export const registerOf = (kind: number | null): Register => kind === fundingKind.guarantee ? registers.guarantees : kind === fundingKind.letterOfCredit || kind === fundingKind.collection ? registers.credits : registers.loans;
export const fundingPath = (register: Register, id: string, company: string) => `${ledgerRoot}/${register.path}/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

const options = <const T extends readonly string[]>(labels: T) => labels.map((label, value) => ({ value: String(value), label }));
export const dayBases = options(["Real days of a 360-day year", "Real days of a 365-day year", "Real days of the year itself"]);
export const repaymentPlans = options(["All at the end", "Equal parts of the loan", "Equal payments with interest", "By a plan of its own"]);
export const plan = { atEnd: 0, equalPrincipal: 1, equalPayments: 2, byHand: 3 } as const;
export const guaranteeTypes = options(["Bid", "Performance", "Advance payment", "Payment", "Customs", "Retention", "Other"]);
export const feeUses = [{ value: "0", label: "A cost now" }, { value: "1", label: "Spread over the loan" }, { value: "2", label: "Part of the cost of the import" }] as const;
export const measures = [{ value: "0", label: "Current assets for each 1 of current liabilities" }, { value: "1", label: "Loans for each 1 of equity" }, { value: "2", label: "Profit before interest for each 1 of interest, over a year" }, { value: "3", label: "Equity" }, { value: "4", label: "Owed to banks and lenders" }] as const;
export const isAmountMeasure = (measure: number) => measure >= 3;
export const labelOf = (list: readonly { value: string; label: string }[], value: number | null) => list.find((item) => item.value === String(value))?.label ?? "–";
const stepLabels = ["Money drawn", "Interest and fees of the days", "Repaid", "Fee of the bank", "Deposit paid", "Deposit returned", "Papers accepted", "Papers paid", "Split by due date", "Guarantee called"] as const;
export const stepLabel = (kind: number) => stepLabels[kind] ?? "Other";
export const papersStatus = { waiting: 0, accepted: 1, refused: 2, paid: 3 } as const;
export const papersStatusLabel = (status: number) => (["To answer", "Accepted", "Refused", "Paid"] as const)[status] ?? "Other";
const paymentLabels = ["Repayment", "Fee", "Deposit", "Payment of papers", "Called guarantee"] as const;
export const paymentLabel = (kind: number) => paymentLabels[kind] ?? "Other";
const partLabels: Readonly<Record<string, string>> = { amount: "Amount", principal: "Loan", interest: "Interest", charge: "Charge", fromMargin: "From the deposit", fromLoan: "From the trade loan", bank: "From the bank account" };
export const partName = (name: string) => partLabels[name] ?? name.replace(/^[a-z]/, (letter) => letter.toUpperCase()).replace(/(?!^)[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
const dueLabels = ["Repayment of a loan", "Interest of a loan", "Facility ends", "Latest day of shipment", "Credit ends", "Answer the papers", "Pay the papers", "Guarantee ends", "Test of a promise"] as const;
export const dueLabel = (kind: number) => dueLabels[kind] ?? "Other";
export const covenantState = { met: 0, close: 1, notMet: 2, unknown: 3 } as const;
export const covenantStateLabel = (state: number) => (["Kept", "Close to the limit", "Not kept", "Not known"] as const)[state] ?? "Other";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const flag = z.boolean().nullish().transform((value) => value ?? false);
const listOf = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const decided = { status: z.number(), createdById: z.string(), ownMayApprove: flag, createdBy: text, decidedBy: text, decisionReason: text };

const limit = z.object({ id: z.string(), version: z.number(), fromDate: z.string(), limit: z.number(), expiresOn: z.string(), reason: text, ...decided });
export type FacilityLimit = z.infer<typeof limit>;
export const facilitySchema = z.object({ id: z.string(), name: z.string(), reference: text, bank: text, currency, security: text, warnAtPercent: z.number(), closedOn: text, limit: maybeNumber, expiresOn: text, used: maybeNumber, reserved: maybeNumber, available: maybeNumber, rateMissing: text, warn: flag,
  limits: listOf(limit), uses: listOf(z.object({ fundingId: z.string(), kind: z.number(), number: z.string(), currency, used: z.number(), reserved: z.number() })) });
export type Facility = z.infer<typeof facilitySchema>;

export const fundingRowSchema = z.object({ id: z.string(), kind: z.number(), number: z.string(), purpose: text, bank: text, beneficiary: text, currency, amount: z.number(), open: z.number(), startDate: z.string(), endDate: z.string(), status: z.number() });
export type FundingRow = z.infer<typeof fundingRowSchema>;
const terms = z.object({ id: z.string(), version: z.number(), fromDate: z.string(), amount: z.number(), endDate: z.string(), rate: z.number(), referenceRate: text, instalments: listOf(z.object({ dueOn: z.string(), principal: z.number() })), onDemand: flag, tolerancePercent: z.number(), latestShipmentOn: text,
  reason: text, waitsForBank: flag, confirmedOn: text, confirmationReference: text, ...decided });
export type FundingTerms = z.infer<typeof terms>;
const link = z.object({ id: z.string(), number: z.string(), kind: z.number(), status: z.number(), available: z.number() });
export const fundingPaymentSchema = z.object({ id: z.string(), kind: z.number(), fundingId: text, fundingKind: maybeNumber, facilityId: text, documentsId: text, for: z.string(), bank: text, date: z.string(), amount: z.number(), currency: text, bankAmount: maybeNumber, bankCurrency: text, reference: text, note: text,
  parts: listOf(z.object({ name: z.string(), amount: z.number() })), createdAt: z.string(), ...decided });
export type FundingPayment = z.infer<typeof fundingPaymentSchema>;
const papers = z.object({ id: z.string(), reference: z.string(), receivedOn: z.string(), replyBy: z.string(), amount: z.number(), differences: listOf(z.string()), status: z.number(), answeredOn: text, dueOn: text, answerReason: text, createdById: z.string(), ownMayApprove: flag, createdBy: text, answeredBy: text,
  shipment: z.object({ id: z.string(), code: text, invoice: text, atPortOn: text, clearedOn: text, arrivedOn: text }).nullish().transform((value) => value ?? null) });
export type TradePapers = z.infer<typeof papers>;
const order = z.object({ purchaseOrderId: z.string(), code: text, supplier: text, total: z.number(), currency: text, changes: listOf(z.string()) });
export type FundingOrder = z.infer<typeof order>;
const step = z.object({ id: z.string(), kind: z.number(), date: z.string(), amount: z.number(), interestFrom: text, interestTo: text, reference: text, note: text, undone: flag, undoes: flag, createdBy: text, entryId: z.string(), entryNumber: maybeNumber });
export type FundingStep = z.infer<typeof step>;
export const fundingSchema = fundingRowSchema.extend({ bankReference: text, facilityId: text, facility: text, security: text, relatedParty: flag, variable: flag, revolving: flag, dayBasis: z.number(), plan: z.number(), repayEveryMonths: z.number(), interestEveryMonths: z.number(),
  pays: link.nullish().transform((value) => value ?? null), paidBy: listOf(link), deferredDays: z.number(), marginPercent: z.number(), papers: listOf(z.string()), guarantee: maybeNumber, appliedOn: text, issuedOn: text, closedOn: text, closingEvidence: text, createdById: z.string(), ownMayApprove: flag, createdBy: text, decidedBy: text, decisionReason: text,
  current: terms, terms: listOf(terms), ledgerCurrency: currency, balances: listOf(z.object({ role: z.number(), amount: z.number(), ledger: z.number() })), interestThrough: text,
  schedule: listOf(z.object({ dueOn: z.string(), principal: z.number(), interest: z.number(), left: z.number() })), steps: listOf(step), payments: listOf(fundingPaymentSchema), currencies: listOf(currency), documents: listOf(papers), orders: listOf(order) });
export type Funding = z.infer<typeof fundingSchema>;

const named = z.object({ id: z.string(), name: z.string() });
export const namesSchema = named.array();
export const fundingOptionsSchema = z.object({ names: listOf(named), currencies: listOf(currency), facilities: listOf(named.extend({ bankId: z.string(), currencyId: z.string() })), credits: listOf(z.object({ id: z.string(), number: z.string(), currencyId: z.string() })) });
export type FundingOptions = z.infer<typeof fundingOptionsSchema>;
export const sourceSchema = z.object({ id: z.string(), code: text, supplier: text, total: maybeNumber, currency: text }).array();
export const positionSchema = z.object({ principal: z.number(), due: z.number(), interest: z.number(), feesLeft: z.number() });
export const monthEndSchema = z.object({ interest: z.number(), split: z.number() });
export const dueSchema = z.object({ kind: z.number(), dueOn: z.string(), late: z.boolean(), name: z.string(), with: text, amount: maybeNumber, currency: text, recordId: z.string(), recordKind: maybeNumber });
export type DueItem = z.infer<typeof dueSchema>;
export const proofSchema = z.object({ asOf: z.string(), currency, agrees: z.boolean(), rows: listOf(z.object({ role: z.number(), account: text, register: z.number(), byHand: z.number(), ledger: z.number() })) });
const covenantTest = z.object({ testedOn: z.string(), value: maybeNumber, limit: z.number(), met: z.boolean(), note: text, confirmedBy: text });
export const covenantSchema = z.object({ id: z.string(), name: z.string(), for: text, measure: z.number(), atLeast: z.boolean(), limit: z.number(), warnWithinPercent: z.number(), value: maybeNumber, state: z.number(), nextTestOn: text, owner: text, endedOn: text, tests: listOf(covenantTest) });
export type Covenant = z.infer<typeof covenantSchema>;
export const covenantOptionsSchema = z.object({ people: listOf(named), facilities: listOf(named), loans: listOf(named) });
const settings = { dueSoonDays: z.number(), interestCheckPercent: z.number(), rateCheckPercent: z.number() };
export const fundingSettingsSchema = z.object({ ...settings, versions: listOf(z.object({ id: z.string(), version: z.number(), ...settings, reason: text, createdAt: z.string(), decidedAt: text, ...decided })) });
export type FundingSettings = z.infer<typeof fundingSettingsSchema>;

/** A percentage with every decimal it was entered with. */
export const percent = (value: number) => `${value.toLocaleString("en-US", { maximumFractionDigits: 10 })}%`;
export const everyMonths = (months: number) => months === 1 ? "Every month" : months === 12 ? "Every year" : `Every ${months} months`;
/** The deposit the bank still holds. */
export const depositHeld = (funding: Funding) => funding.balances.find((item) => item.role === 71)?.amount ?? 0;
export const waitingTerms = (funding: Funding) => funding.terms.find((item) => item.status === decision.waiting) ?? null;
export const waitingPayments = (funding: Funding) => funding.payments.filter((item) => item.status === decision.waiting);

/** The next steps that make sense for where a record stands. The server decides in the end. */
export function nextSteps(funding: Funding) {
  const running = isRunning(funding.status); const loan = funding.kind === fundingKind.loan || funding.kind === fundingKind.tradeLoan; const collection = funding.kind === fundingKind.collection;
  const issued = funding.status === fundingStatus.issued; const open = collection ? running : issued;
  return {
    apply: !loan && !collection && funding.status === fundingStatus.approved, issue: !loan && !collection && funding.status === fundingStatus.applied,
    // A trade loan that pays a credit is drawn when the papers are paid.
    draw: loan && running && !funding.pays, repay: loan && running && funding.open > 0, interest: loan && running && funding.open > 0,
    margin: !loan && running && !collection && funding.marginPercent > 0, marginReturn: depositHeld(funding) > 0, receive: funding.kind !== fundingKind.guarantee && !loan && open, call: funding.kind === fundingKind.guarantee && issued,
    fee: running, terms: running && !waitingTerms(funding) && !funding.terms.some((item) => item.waitsForBank), close: running,
  };
}
/** Papers that differ from the credit need the person who may accept that. */
export const acceptKey = (item: TradePapers) => item.differences.length ? k.acceptDifferences : k.acceptPapers;
/** Accepted papers can be handed back only while nothing about them is in the books. */
export const canRefuse = (funding: Funding, item: TradePapers) => item.status === papersStatus.waiting || (item.status === papersStatus.accepted && funding.deferredDays === 0);
