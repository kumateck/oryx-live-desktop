import { z } from "zod";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { addressDay, yearStart } from "./statements";
import { dateText, dayInBooks, decision, ledgerRoot, localDay, type LedgerCompany } from "./ledger";

// The numbers are the server's.
export const taxKind = { sale: 0, purchase: 1, import: 2, withheldFromSupplier: 3, withheldByCustomer: 4, profit: 5 } as const;
export const taxKinds = [{ value: "0", label: "Sale" }, { value: "1", label: "Purchase" }, { value: "2", label: "Import" }, { value: "3", label: "Kept back from suppliers" }, { value: "4", label: "Kept back by customers" }, { value: "5", label: "Profit" }] as const;
export const taxTreatments = [{ value: "0", label: "Taxable" }, { value: "1", label: "Zero-rated" }, { value: "2", label: "Exempt" }] as const;
export const taxRecoveries = [{ value: "0", label: "All of it" }, { value: "1", label: "Nothing" }, { value: "2", label: "A share, by taxable sales" }] as const;
const label = (options: readonly SelectOption[], value: number) => options.find((item) => item.value === String(value))?.label ?? "Other";
export const taxKindLabel = (kind: number) => label(taxKinds, kind);
export const taxTreatmentLabel = (treatment: number) => label(taxTreatments, treatment);
export const taxRecoveryLabel = (recovery: number) => label(taxRecoveries, recovery);
export const isPurchase = (kind: number) => kind === taxKind.purchase || kind === taxKind.import;
export const paymentKinds = [{ value: "0", label: "A return" }, { value: "1", label: "Import taxes" }, { value: "2", label: "Income tax instalment" }, { value: "3", label: "Income tax of a year" }] as const;
export const paymentKindLabel = (kind: number) => label(paymentKinds, kind);
export const incomeTaxKinds = [{ value: "0", label: "Estimate" }, { value: "1", label: "Calculation of the year" }] as const;
export const incomeTaxKindLabel = (kind: number) => label(incomeTaxKinds, kind);
export const taxLabels = [{ value: "0", label: "Counts for tax" }, { value: "1", label: "Left out" }] as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });
const entryLink = z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null);
const decided = { status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text };

const taxPart = z.object({ name: z.string(), rate: maybeNumber, on: z.array(z.string()).nullish().transform((value) => value ?? []), neverClaimed: z.boolean().nullish().transform((value) => value ?? false) });
export const taxCodeSchema = z.object({ id: z.string(), code: z.string(), version: z.number(), name: z.string(), kind: z.number(), treatment: z.number(), recovery: z.number(), parts: taxPart.array(), return: text, yearlyThreshold: maybeNumber,
  fromDate: z.string(), toDate: text, source: z.string(), sourceDate: z.string(), note: text, pack: text, ...decided });
export type TaxCode = z.infer<typeof taxCodeSchema>;

export const taxQuoteSchema = z.object({ notice: text, base: z.number(), tax: z.number(), claimable: z.number(), cost: z.number(), total: z.number(), explanation: text,
  parts: z.object({ name: z.string(), rate: maybeNumber, base: z.number(), amount: z.number(), taxCurrencyAmount: z.number(), claimable: z.boolean() }).array() });
export type TaxQuote = z.infer<typeof taxQuoteSchema>;

const taxTotal = z.object({ return: text, code: z.string(), name: z.string(), kind: z.number(), treatment: z.number(), part: z.string(), rate: maybeNumber, claimable: z.boolean(), documents: z.number(), taxBase: z.number(), taxAmount: z.number(), ledgerAmount: z.number() });
export type TaxTotal = z.infer<typeof taxTotal>;
export const taxReportSchema = z.object({ notice: text, ledgerCurrency: currency, taxCurrency: currency.nullish().transform((value) => value ?? null), salesInLedger: z.number(), salesWithoutCode: z.number(), totals: taxTotal.array(),
  accounts: z.object({ accountId: z.string(), number: z.string(), name: z.string(), ledger: z.number(), taxLines: z.number(), settled: z.number(), byHand: z.number(), agrees: z.boolean() }).array() });
export type TaxReport = z.infer<typeof taxReportSchema>;

export const taxLineSchema = z.object({ id: z.string(), entryId: z.string(), entryNumber: maybeNumber, date: z.string(), code: z.string(), codeName: z.string(), kind: z.number(), part: z.string(), rate: maybeNumber, party: text, taxNumber: text, document: text, reason: text,
  base: z.number(), amount: z.number(), currency: text, taxAmount: z.number(), evidence: text, evidenceDate: text, inReturn: z.boolean(), reversed: z.boolean(), claimBy: text });
export type TaxLine = z.infer<typeof taxLineSchema>;
/** Which documents to list, in the server's order. */
export const taxLineViews = [{ value: "0", label: "All documents" }, { value: "1", label: "Purchases without a tax invoice" }, { value: "2", label: "Certificates to give" }, { value: "3", label: "Certificates given" }, { value: "4", label: "Certificates to receive" }, { value: "5", label: "Certificates received" }] as const;
const lineViewNumbers = [0, 1, 2, 3, 4, 5] as const;
export const lineViewNumber = (value: string | null) => lineViewNumbers.find((item) => String(item) === value) ?? 0;

const figures = { fromDate: z.string(), toDate: z.string(), dueDate: z.string(), due: z.number(), charged: z.number(), claimed: z.number(), withheld: z.number(), lost: z.number(), expired: z.number(), taxableSales: z.number(), allSales: z.number() };
export const taxReturnSchema = z.object({ id: z.string(), return: z.string(), name: z.string(), entry: entryLink, payable: z.number(), paid: z.number(), filedReference: text, filedOn: text, ...figures, ...decided });
export type TaxReturn = z.infer<typeof taxReturnSchema>;
export const taxPreviewSchema = z.object({ return: z.string(), name: z.string(), lineCount: z.number(), withoutInvoice: z.number(), withoutInvoiceAmount: z.number(), totals: taxTotal.array(), ...figures });
export type TaxFigures = Pick<TaxReturn, keyof typeof figures>;
export const returnKindSchema = z.object({ key: z.string(), name: z.string() });
export const taxPaymentSchema = z.object({ id: z.string(), kind: z.number(), return: text, date: z.string(), amount: z.number(), reference: z.string(), entry: entryLink });
export type TaxPayment = z.infer<typeof taxPaymentSchema>;
export const taxDueSchema = z.object({ kind: z.number(), name: z.string(), dueDate: z.string(), from: z.string(), to: z.string(), amount: maybeNumber, done: z.boolean(), late: z.boolean() });
export type TaxDue = z.infer<typeof taxDueSchema>;
export const returnStatusLabel = (item: Pick<TaxReturn, "status" | "filedReference">) => item.status === decision.approved ? item.filedReference ? "Filed" : "Approved, not filed" : item.status === decision.rejected ? "Rejected" : "Awaiting approval";
/** What is left to pay for an approved return. */
export const leftToPay = (item: Pick<TaxReturn, "status" | "payable" | "paid">) => item.status === decision.approved ? Math.max(0, Number((item.payable - item.paid).toFixed(2))) : 0;

export const taxPartySchema = z.object({ partyId: z.string(), name: z.string(), taxNumber: text, exemptionReference: text, exemptUntil: text, version: z.number() });
export type TaxParty = z.infer<typeof taxPartySchema>;

const taxResultLine = z.object({ name: z.string(), base: z.number(), rate: maybeNumber, amount: z.number() });
export type IncomeTaxLine = z.infer<typeof taxResultLine>;
export const incomeTaxSchema = z.object({ id: z.string(), kind: z.number(), fromDate: z.string(), toDate: z.string(), entry: entryLink, outOfDate: z.boolean(), accountsWithoutLabel: z.string().array(), ...decided,
  input: z.object({ generalCode: text, deferredAssetReason: text, expectedProfit: z.number(), levyCodes: z.string().array(), deferredCode: text, adjustments: z.object({ name: z.string(), amount: z.number(), permanent: z.boolean(), reason: text }).array(),
    shares: z.object({ code: z.string(), amount: z.number(), proof: text }).array(), losses: z.object({ year: z.number(), available: z.number(), used: z.number() }).array(),
    differences: z.object({ name: z.string(), liability: z.boolean(), bookValue: z.number(), taxValue: z.number(), inTaxCurrency: z.boolean() }).array() }),
  result: z.object({ profitBeforeTax: z.number(), leftOut: z.number(), adjustments: z.number(), lossesUsed: z.number(), chargeable: z.number(), taxes: taxResultLine.array(), levies: taxResultLine.array(), deferred: taxResultLine.array(), incomeTax: z.number(), levy: z.number(),
    deferredTax: z.number(), deferredBefore: z.number(), alreadyPosted: z.number(), paidInAdvance: z.number(), provenCertificates: z.number(), unprovenCertificates: z.number(), stillToPay: z.number(), incomeTaxInTaxCurrency: z.number(), whyNotGeneralRate: taxResultLine.array() }) });
export type IncomeTaxPaper = z.infer<typeof incomeTaxSchema>;
export const accountLabelSchema = z.object({ accountId: z.string(), number: z.string(), name: z.string(), type: z.number(), label: maybeNumber });
export type AccountLabel = z.infer<typeof accountLabelSchema>;

export const percent = (rate: number | null) => rate === null ? "As assessed" : `${rate.toLocaleString("en-US", { maximumFractionDigits: 4 })}%`;
export type TaxPage = "tax" | "tax-codes" | "tax-returns" | "tax-details" | "income-tax" | "income-tax/new";
export const taxPath = (page: TaxPage, company: string) => `${ledgerRoot}/${page}?company=${encodeURIComponent(company)}`;
export const incomeTaxPath = (id: string, company: string) => `${ledgerRoot}/income-tax/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

/** The newest approved version of each code that counts on a day. The server decides again. */
export function codesOn(codes: readonly TaxCode[], day: string, kinds: readonly number[]): TaxCode[] {
  const found = new Map<string, TaxCode>();
  for (const item of codes) {
    if (item.status !== decision.approved || item.fromDate.slice(0, 10) > day || !kinds.includes(item.kind)) continue;
    const known = found.get(item.code);
    if (!known || item.fromDate > known.fromDate || (item.fromDate === known.fromDate && item.version > known.version)) found.set(item.code, item);
  }
  return [...found.values()].filter((item) => item.toDate === null || item.toDate.slice(0, 10) >= day);
}
export const codeOption = (item: Pick<TaxCode, "code" | "name">): SelectOption => ({ value: item.code, label: `${item.code}: ${item.name}` });

export interface TaxChoice { view: "report" | "documents"; from: string; to: string; list: string }
/** Which days and which list the address asks for. */
export function readTaxChoice(params: URLSearchParams, company: LedgerCompany, today?: Date): TaxChoice {
  const to = addressDay(params.get("to")) ?? dateText(dayInBooks(company, today)); const asked = addressDay(params.get("from")) ?? yearStart(company, to);
  return { view: params.get("view") === "documents" ? "documents" : "report", from: asked <= to ? asked : to, to, list: String(lineViewNumber(params.get("list"))) };
}
/** The last month that is over, as the month picker writes it. */
export const lastMonth = (today = new Date()) => dateText(new Date(today.getFullYear(), today.getMonth() - 1, 1)).slice(0, 7);
export const monthEnd = (month: string) => { const day = localDay(`${month}-01`); return dateText(new Date(day.getFullYear(), day.getMonth() + 1, 0)); };
