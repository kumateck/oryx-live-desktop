import { z } from "zod";
import { formatDate } from "@/shared/format/dates";

export const ledgerKeys = {
  viewCompanies: "CanViewFinanceCompanies", createCompany: "CanCreateFinanceCompany", editSettings: "CanEditFinanceCompanySettings", assignPeople: "CanAssignFinanceCompanyAccess",
  viewAccounts: "CanViewFinanceAccounts", createAccount: "CanCreateFinanceAccount", editAccount: "CanEditFinanceAccount", editRoles: "CanEditFinanceAccountRoles", closeAccount: "CanCloseFinanceAccount",
  viewRates: "CanViewFinanceRates", createRate: "CanCreateFinanceRate", approveRate: "CanApproveFinanceRate", rejectRate: "CanRejectFinanceRate",
  viewEntries: "CanViewFinanceEntries", createEntry: "CanCreateFinanceEntry", approveEntry: "CanApproveFinanceEntry", rejectEntry: "CanRejectFinanceEntry", reverseEntry: "CanReverseFinanceEntry",
  viewStatements: "CanViewFinanceStatements", exportStatements: "CanExportFinanceStatements",
  viewPayables: "CanViewFinancePayableItems", viewReceivables: "CanViewFinanceReceivableItems", matchItems: "CanAllocateFinancePayment", undoMatch: "CanReverseFinanceAllocation",
  viewParties: "CanViewFinanceParties", createParty: "CanCreateFinanceParty", editParty: "CanEditFinanceParty",
  viewStockValue: "CanViewFinanceStockValue", viewProductionRates: "CanViewFinanceProductionRates", createProductionRate: "CanCreateFinanceProductionRate", approveProductionRate: "CanApproveFinanceProductionRate", rejectProductionRate: "CanRejectFinanceProductionRate",
  viewRules: "CanViewFinancePostingRules", createRule: "CanCreateFinancePostingRule", approveRule: "CanApproveFinancePostingRule", rejectRule: "CanRejectFinancePostingRule",
  viewClose: "CanViewFinanceClose", signTask: "CanSignFinanceCloseTask", postRevaluation: "CanPostFinanceRevaluation", closeMonth: "CanCloseFinancePeriod", askReopening: "CanRequestFinancePeriodReopening", approveReopening: "CanApproveFinancePeriodReopening",
  rejectReopening: "CanRejectFinancePeriodReopening", openYear: "CanOpenFinanceYear", moveProfit: "CanPrepareFinanceYearTransfer",
  viewFacts: "CanViewFinanceWaitingEvents", retryFact: "CanRetryFinanceWaitingEvent", dismissFact: "CanDismissFinanceWaitingEvent", loadSample: "CanLoadFinanceSampleData", resetPractice: "CanResetFinancePracticeCompany",
  viewLoans: "CanViewFinanceLoans", createLoan: "CanCreateFinanceLoan", approveLoan: "CanApproveFinanceLoan", rejectLoan: "CanRejectFinanceLoan", editLoanTerms: "CanEditFinanceLoanTerms", approveLoanTerms: "CanApproveFinanceLoanTerms", rejectLoanTerms: "CanRejectFinanceLoanTerms",
  closeLoan: "CanCloseFinanceLoan", drawLoan: "CanRecordFinanceLoanDrawing", repayLoan: "CanCreateFinanceLoanRepayment", postInterest: "CanPostFinanceLoanInterest",
  viewCredits: "CanViewFinanceTradeCredits", createCredit: "CanCreateFinanceTradeCredit", approveCredit: "CanApproveFinanceTradeCredit", rejectCredit: "CanRejectFinanceTradeCredit", editCreditTerms: "CanEditFinanceTradeCreditTerms", approveCreditTerms: "CanApproveFinanceTradeCreditTerms",
  rejectCreditTerms: "CanRejectFinanceTradeCreditTerms", creditBankStep: "CanRecordFinanceTradeCreditBankStep", closeCredit: "CanCloseFinanceTradeCredit", receivePapers: "CanReceiveFinanceTradeDocuments", acceptPapers: "CanAcceptFinanceTradeDocuments",
  acceptDifferences: "CanAcceptFinanceTradeDocumentDifferences", refusePapers: "CanRefuseFinanceTradeDocuments", payPapers: "CanCreateFinanceTradeDocumentPayment",
  viewGuarantees: "CanViewFinanceGuarantees", createGuarantee: "CanCreateFinanceGuarantee", approveGuarantee: "CanApproveFinanceGuarantee", rejectGuarantee: "CanRejectFinanceGuarantee", editGuaranteeTerms: "CanEditFinanceGuaranteeTerms", approveGuaranteeTerms: "CanApproveFinanceGuaranteeTerms",
  rejectGuaranteeTerms: "CanRejectFinanceGuaranteeTerms", guaranteeBankStep: "CanRecordFinanceGuaranteeBankStep", closeGuarantee: "CanCloseFinanceGuarantee", callGuarantee: "CanCreateFinanceGuaranteeCall",
  viewFacilities: "CanViewFinanceFacilities", createFacility: "CanCreateFinanceFacility", editFacilityLimit: "CanEditFinanceFacilityLimit", approveFacilityLimit: "CanApproveFinanceFacilityLimit", rejectFacilityLimit: "CanRejectFinanceFacilityLimit", closeFacility: "CanCloseFinanceFacility",
  bankFee: "CanCreateFinanceBankFee", payMargin: "CanCreateFinanceMarginPayment", returnMargin: "CanRecordFinanceMarginReturn", viewFundingPayments: "CanViewFinanceFundingPayments", approveFundingPayment: "CanApproveFinanceFundingPayment", rejectFundingPayment: "CanRejectFinanceFundingPayment",
  viewFundingDue: "CanViewFinanceFundingDue", viewFundingProof: "CanViewFinanceFundingProof", viewCovenants: "CanViewFinanceCovenants", createCovenant: "CanCreateFinanceCovenant", confirmCovenant: "CanConfirmFinanceCovenantTest", endCovenant: "CanEndFinanceCovenant",
  viewFundingSettings: "CanViewFinanceFundingSettings", editFundingSettings: "CanEditFinanceFundingSettings", approveFundingSettings: "CanApproveFinanceFundingSettings", rejectFundingSettings: "CanRejectFinanceFundingSettings",
} as const;
const audit = (subModule: string) => ({ module: "Finance", subModule });
export const ledgerAudit = { companies: audit("Ledger Companies"), close: audit("Ledger Month Close"), accounts: audit("Ledger Accounts"), rates: audit("Ledger Exchange Rates"), entries: audit("Ledger Entries"), statements: audit("Ledger Statements"), items: audit("Ledger Open Items"), parties: audit("Ledger Customers and Suppliers"), stock: audit("Ledger Stock Value"), productionRates: audit("Ledger Production Rates"), rules: audit("Ledger Posting Rules"), facts: audit("Ledger Facts"), facilities: audit("Ledger Bank Facilities"), loans: audit("Ledger Loans"), credits: audit("Ledger Trade Credit"), guarantees: audit("Ledger Guarantees"), fundingPayments: audit("Ledger Funding Payments"), fundingControl: audit("Ledger Funding Control") };

export const ledgerRoot = "/finance-ledger";
/** Every ledger address names its company, so a shared link opens the same books. */
export const ledgerPath = (page: "" | "setup" | "accounts" | "rates" | "entries" | "entries/new" | "statements" | "open-items" | "parties" | "stock-value" | "production-rates" | "close" | "waiting" | "rules" | "loans" | "trade-credits" | "guarantees" | "facilities" | "funding-payments" | "funding-due" | "funding-proof" | "covenants" | "funding-settings", company: string) => `${ledgerRoot}${page ? `/${page}` : ""}?company=${encodeURIComponent(company)}`;
export const entryPath = (id: string, company: string) => `${ledgerRoot}/entries/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

// The numbers are the server's.
export const decision = { waiting: 0, approved: 1, rejected: 2 } as const;
const named = <const T extends readonly string[]>(names: T) => names.map((label, value) => ({ value: String(value), label }));
export const accountTypes = named(["Asset", "Liability", "Equity", "Income", "Expense"]);
// By the server's number, because other parts of the ledger bring numbers of their own.
const laterRoles = [{ value: "25", label: "Receivables, change in exchange rates" }, { value: "26", label: "Payables, change in exchange rates" }, { value: "27", label: "Bank and cash, change in exchange rates" },
  { value: "28", label: "Exchange differences on open balances" }, { value: "29", label: "Retained earnings" },
  { value: "65", label: "Loans due after a year" }, { value: "66", label: "Loans due within a year" }, { value: "67", label: "Interest owed to banks" }, { value: "68", label: "Interest and costs of loans" }, { value: "69", label: "Loan fees still to spread" },
  { value: "70", label: "Fees of banks" }, { value: "71", label: "Deposits held by banks" }, { value: "72", label: "Accepted import bills" }, { value: "73", label: "Import finance" }, { value: "74", label: "Guarantees called by others" }] as const;
export const accountRoles = [...named(["Bank", "Customers", "Suppliers", "Other creditors", "Claims on suppliers", "Goods received, not invoiced", "Quarantine stock", "Raw stock", "Work in progress",
  "Finished stock", "Labour pool", "Overhead pool", "Equity", "Revenue", "Cost of sales", "Quality loss", "Unabsorbed overhead", "Exchange differences"]), ...laterRoles];
const labelOf = (options: readonly { value: string; label: string }[], value: number | null) => options.find((item) => item.value === String(value))?.label ?? "–";
export const typeLabel = (type: number) => labelOf(accountTypes, type);
export const roleLabel = (role: number | null) => labelOf(accountRoles, role);
/** Places in the statements, in the server's order, each with the types of account it fits. */
const groups = [["Non-current assets", [0]], ["Current assets", [0]], ["Equity", [2]], ["Non-current liabilities", [1]], ["Current liabilities", [1]], ["Revenue", [3]], ["Cost of sales", [4]], ["Other operating income", [3]], ["Operating expenses", [4]],
  ["Investing", [3, 4]], ["Financing", [3, 4]], ["Income tax", [3, 4]]] as const satisfies readonly (readonly [string, readonly number[]])[];
const groupNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
export const groupLabel = (group: number) => groups[group]?.[0] ?? "Other";
export const groupNumber = (value: string | undefined) => groupNumbers.find((item) => String(item) === value);
/** The places an account of this type may have. The server refuses any other. */
export const groupOptions = (type: number | null) => groups.flatMap(([label, types], value) => types.some((item) => item === type) ? [{ value: String(value), label }] : []);
const roleNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 25, 26, 27, 28, 29, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74] as const;
/** The server's number for a chosen use; undefined when none is chosen. */
export const roleNumber = (value: string | undefined) => roleNumbers.find((item) => String(item) === value);
export const entryStatusLabel = (status: number) => status === decision.approved ? "Posted" : status === decision.rejected ? "Rejected" : "Awaiting approval";
export const rateStatusLabel = (status: number) => status === decision.approved ? "Approved" : status === decision.rejected ? "Rejected" : "Awaiting approval";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currencySchema = z.object({ id: z.string(), name: text, symbol: text });
const maybeCurrency = currencySchema.nullish().transform((value) => value ?? null);
export type LedgerCurrency = z.infer<typeof currencySchema>;
export const currenciesSchema = currencySchema.array();
export const companySchema = z.object({ id: z.string(), legalName: z.string(), kind: z.number(), ledgerCurrency: currencySchema, ledgerDecimals: z.number(), rateMaxAgeDays: z.number(), firstDate: z.string(), lastDate: z.string(),
  periods: z.object({ year: z.number(), startDate: z.string() }).array().nullish().transform((value) => value ?? []),
  address: text, taxNumber: text, invoiceCurrency: maybeCurrency, taxCurrency: maybeCurrency, countryPack: text, countryPackVersion: maybeNumber, industryPack: text, industryPackVersion: maybeNumber, stockCostMethod: z.number().nullish().transform((value) => value ?? 0), stockCostMethodFixed: z.boolean().nullish().transform((value) => value ?? false), version: z.number() });
export type LedgerCompany = z.infer<typeof companySchema>;
export const personSchema = z.object({ userId: z.string(), name: z.string(), isMember: z.boolean() });
export const accountSchema = z.object({ id: z.string(), number: z.string(), name: z.string(), type: z.number(), role: maybeNumber, control: maybeNumber, group: maybeNumber, isClosed: z.boolean(), version: z.number() });
export type LedgerAccount = z.infer<typeof accountSchema>;
export const rateSchema = z.object({ id: z.string(), baseCurrency: currencySchema, quoteCurrency: currencySchema, rate: z.number(), date: z.string(), source: text, status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type LedgerRate = z.infer<typeof rateSchema>;
/** What an entry or a fact did to one batch. */
export const stockMoveSchema = z.object({ id: z.string(), date: z.string(), entry: z.object({ id: z.string(), number: maybeNumber }), source: maybeNumber, reference: text, batchId: z.string(), batch: z.string(), item: z.string(), unit: z.string(),
  place: z.number(), quantity: z.number(), value: z.number(), actualCost: z.number(), part: maybeNumber, from: text });
export type StockMove = z.infer<typeof stockMoveSchema>;
export const entrySummarySchema = z.object({ id: z.string(), number: maybeNumber, date: z.string(), reason: z.string(), status: z.number(), total: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string() });
export type LedgerEntrySummary = z.infer<typeof entrySummarySchema>;
const linkSchema = z.object({ id: z.string(), number: maybeNumber, status: z.number() }).nullish().transform((value) => value ?? null);
export const entrySchema = entrySummarySchema.extend({
  source: z.object({ type: z.number(), reference: text, ruleVersion: z.number() }).nullish().transform((value) => value ?? null),
  decidedBy: text, decidedAt: text, decisionReason: text, reverses: linkSchema, reversedBy: linkSchema,
  lines: z.array(z.object({ id: z.string(), accountNumber: z.string(), accountName: z.string(), debit: z.number(), credit: z.number(), currency: currencySchema, currencyAmount: z.number(), rate: maybeNumber, rateDate: text, note: text, party: text, document: text, dueDate: text })),
  stock: z.array(stockMoveSchema).nullish().transform((value) => value ?? []),
});
export type LedgerEntry = z.infer<typeof entrySchema>;
export const trialBalanceSchema = z.object({ asOf: text, currency: currencySchema, totalDebit: z.number(), totalCredit: z.number(),
  lines: z.array(z.object({ accountId: z.string(), number: z.string(), name: z.string(), type: z.number(), debit: z.number(), credit: z.number() })) });
export type TrialBalanceLine = z.infer<typeof trialBalanceSchema>["lines"][number];

export const currencyName = (currency: LedgerCurrency) => [currency.name, currency.symbol ? `(${currency.symbol})` : null].filter(Boolean).join(" ") || "Unnamed currency";
/** A ledger date is a calendar day. Read it as local midnight so a time zone cannot move it to the day before. */
export const ledgerDate = (value: string) => formatDate(`${value.slice(0, 10)}T00:00:00`) ?? "–";
export const dateText = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
export const localDay = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`);
/** Today, or the nearest day the company's books cover. */
export function dayInBooks(company: LedgerCompany, today = new Date()): Date {
  const first = localDay(company.firstDate); const last = localDay(company.lastDate);
  return today < first ? first : today > last ? last : new Date(today.getFullYear(), today.getMonth(), today.getDate());
}
/** A rate with every decimal it was entered with. */
export const rateText = (rate: number) => rate.toLocaleString("en-US", { maximumFractionDigits: 10 });

const option = z.object({ value: z.string().min(1), label: z.string() });
export const chosen = (message: string) => option.nullable().refine((value): boolean => Boolean(value), message);
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
export const companyFormSchema = z.object({ legalName: words("Enter the company's legal name", 200), country: chosen("Choose a country, or no country pack"), industry: chosen("Choose an industry, or no industry pack"), currency: chosen("Choose the currency the books are kept in"), start: z.string().min(1, "Choose the month the financial year starts") });
export type CompanyFormValues = z.infer<typeof companyFormSchema>;
export const accountFormSchema = z.object({ number: words("Enter the account number", 20).regex(/^[\p{L}\p{N}.-]*$/u, "Use letters, digits, dots or dashes"), name: words("Enter the account name", 200), type: chosen("Choose the type"), group: option.nullable() })
  .refine((value) => !value.group || groupOptions(value.type ? Number(value.type.value) : null).some((item) => item.value === value.group?.value), { path: ["group"], message: "Choose a place that fits the type" });
export type AccountFormValues = z.infer<typeof accountFormSchema>;
/** A place can be changed but not taken away, so an account that has one must keep one. */
export const accountEditSchema = (placed: boolean) => z.object({ name: words("Enter the account name", 200), group: option.nullable().refine((value) => !placed || Boolean(value), "Choose a place in the statements") });
export type AccountEditValues = z.infer<ReturnType<typeof accountEditSchema>>;
export const accountRoleSchema = z.object({ role: option.nullable() });
export const rateFormSchema = z.object({ currency: chosen("Choose the other currency"), per: z.enum(["ledger", "other"]), rate: z.number({ message: "Enter the rate" }).refine((value) => value > 0, "The rate must be above zero"), date: day("Choose the day of the rate"), source: words("Say where the rate comes from", 200) });
export type RateFormValues = z.infer<typeof rateFormSchema>;
export const reversalFormSchema = z.object({ date: day("Choose the date"), reason: words("Give the reason", 500) });
export type ReversalFormValues = z.infer<typeof reversalFormSchema>;

const entryLineForm = z.object({ account: chosen("Choose an account"), side: z.enum(["0", "1"]), currencyId: z.string().min(1, "Choose a currency"), amount: z.number().nullable().refine((value): boolean => value !== null && value > 0, "Enter an amount above zero"),
  note: z.string().trim().max(300, "Keep this within 300 characters"),
  // Only an account that holds open items asks for these.
  named: z.boolean(), party: option.nullable(), document: z.string().trim().max(100, "Keep this within 100 characters"), dueDate: z.date().nullable() })
  .refine((line) => !line.named || Boolean(line.party), { path: ["party"], message: "Choose the customer or supplier" });
export const entryFormSchema = z.object({ date: day("Choose the date"), reason: words("Say what the entry is for", 500), lines: z.array(entryLineForm).min(2, "An entry needs at least two lines") });
export type EntryFormValues = z.infer<typeof entryFormSchema>;

/** Totals per side when every line is in the ledger currency; null when some lines still need the server's rate. */
export function entryTotals(lines: EntryFormValues["lines"], currencyId: string): { debit: number; credit: number } | null {
  if (lines.some((line) => line.currencyId !== currencyId)) return null;
  const sum = (side: string) => Number(lines.filter((line) => line.side === side).reduce((total, line) => total + (line.amount ?? 0), 0).toFixed(6));
  return { debit: sum("0"), credit: sum("1") };
}
