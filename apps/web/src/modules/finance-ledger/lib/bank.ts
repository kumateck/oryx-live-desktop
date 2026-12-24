import { z } from "zod";
import { chosen, currencyName, decision, ledgerPath, ledgerRoot, type LedgerCompany } from "./ledger";

// The numbers are the server's.
export const paymentMethods = [{ value: "0", label: "Bank transfer" }, { value: "1", label: "Mobile money" }, { value: "2", label: "Cheque" }] as const;
export const cheque = 2;
export const methodLabel = (method: number) => paymentMethods.find((item) => item.value === String(method))?.label ?? "Other";
export const methodNumber = (value: string | undefined) => ([0, 1, 2] as const).find((item) => String(item) === value);

const text = z.string().nullish().transform((value) => value?.trim() || null);
const maybeNumber = z.number().nullish().transform((value) => value ?? null);
const currency = z.object({ id: z.string(), name: text, symbol: text });

export const bankAccountSchema = z.object({ id: z.string(), name: z.string(), bankName: z.string(), branch: text, maskedNumber: z.string(), swift: text, currency, ledgerAccountId: z.string(), ledgerAccountNumber: z.string(), ledgerAccountName: z.string(),
  paymentLimit: z.number(), dailyLimit: z.number(), newPaymentLimit: maybeNumber, newDailyLimit: maybeNumber, limitsAskedById: text, limitsAskedBy: text, status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text, isClosed: z.boolean(), version: z.number() });
export type BankAccount = z.infer<typeof bankAccountSchema>;
/** Whether new limits wait for a second person. */
export const limitsWait = (account: BankAccount) => account.newPaymentLimit !== null;
export const bankAccountState = (account: BankAccount) => account.isClosed ? "Closed" : account.status === decision.waiting ? "Awaiting approval" : account.status === decision.rejected ? "Rejected" : limitsWait(account) ? "New limits asked" : "Approved";
/** Who asked for what now waits, because that person cannot approve it. */
export const askedBy = (account: BankAccount) => account.status === decision.waiting ? account.createdById : account.limitsAskedById;
export const needsDecision = (account: BankAccount) => !account.isClosed && (account.status === decision.waiting || limitsWait(account));
export const inUse = (account: BankAccount) => account.status === decision.approved && !account.isClosed;
export const accountLabel = (account: BankAccount) => `${account.name} ${account.maskedNumber}, ${account.currency.symbol ?? currencyName(account.currency)}`;
export const fullNumberSchema = z.object({ accountNumber: z.string() });

export const bankDetailSchema = z.object({ id: z.string(), partyId: z.string(), party: z.string(), method: z.number(), currency, bankName: z.string(), branch: text, swift: text, accountName: z.string(), maskedNumber: z.string(), evidence: text, calledPerson: text, calledOn: text,
  status: z.number(), createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text, endedAt: text, endReason: text, usableFrom: text, warnings: z.string().array().nullish().transform((value) => value ?? []) });
export type BankDetail = z.infer<typeof bankDetailSchema>;
export const bankDetailState = (detail: BankDetail) => detail.endedAt ? "Ended" : detail.status === decision.waiting ? "Awaiting approval" : detail.status === decision.rejected ? "Rejected" : "Approved";

const words = (message: string, most: number) => z.string().trim().min(1, message).max(most, `Keep this within ${most} characters`);
const maybeWords = (most: number) => z.string().trim().max(most, `Keep this within ${most} characters`);
const accountNumber = words("Enter the account number", 50).regex(/^[A-Za-z0-9 -]*$/, "Use letters, digits, spaces or dashes");
const swift = z.string().trim().regex(/^$|^[A-Za-z0-9]{8}([A-Za-z0-9]{3})?$/, "A SWIFT code has 8 or 11 letters and digits");
const limit = (message: string) => z.number({ message }).refine((value) => value > 0, "The limit must be above zero");
const limits = { paymentLimit: limit("Enter the most for one payment"), dailyLimit: limit("Enter the most for one day") };
const dayHoldsPayment = (value: { paymentLimit: number; dailyLimit: number }) => value.dailyLimit >= value.paymentLimit;
const dayTooLow = { path: ["dailyLimit"], message: "A day must allow at least one payment" };
const option = z.object({ value: z.string(), label: z.string() });
export const bankAccountFormSchema = z.object({ name: words("Enter a name for the account", 100), bankName: words("Enter the bank", 100), branch: maybeWords(100), accountNumber, swift, currency: chosen("Choose the currency"), ledgerAccount: chosen("Choose the ledger account"), ...limits }).refine(dayHoldsPayment, dayTooLow);
export type BankAccountFormValues = z.infer<typeof bankAccountFormSchema>;
export const limitsFormSchema = z.object(limits).refine(dayHoldsPayment, dayTooLow);
export type LimitsFormValues = z.infer<typeof limitsFormSchema>;
export const bankDetailFormSchema = z.object({ party: chosen("Choose the supplier"), method: chosen("Choose how it is paid"), currency: chosen("Choose the currency"), bankName: words("Enter the bank or network", 100), branch: maybeWords(100), swift, accountName: words("Enter the name on the account", 100), accountNumber, evidence: words("Say what proves these details", 500) });
export type BankDetailFormValues = z.infer<typeof bankDetailFormSchema>;
const day = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);
export const callFormSchema = z.object({ calledPerson: words("Say whom you called", 200), calledOn: day("Choose the day of the call") });
export type CallFormValues = z.infer<typeof callFormSchema>;

const cashAccount = z.object({ id: z.string(), name: z.string(), currency, ledgerBalance: z.number(), statementBalance: maybeNumber, statementDate: text, paymentsUnderWay: maybeNumber, available: maybeNumber, reconciledTo: text });
export type CashAccount = z.infer<typeof cashAccount>;
const cashForecast = z.object({ currency, balance: z.number(), notMatchedFromCustomers: z.number(), notMatchedWithSuppliers: z.number(), lateFromCustomers: z.number(), lateToSuppliers: z.number(), laterIn: z.number(), laterOut: z.number(),
  weeks: z.object({ start: z.string(), in: z.number(), outInPayments: z.number(), outDue: z.number(), closing: z.number() }).array() });
export type CashForecast = z.infer<typeof cashForecast>;
export const cashSchema = z.object({ asOf: z.string(), accounts: cashAccount.array(), currencies: cashForecast.array() });

export const lineSchema = z.object({ id: z.string(), date: z.string(), amount: z.number(), reference: text, description: text, isOpening: z.boolean(), matchId: text, explanation: text, explainedBy: text });
export type BankLine = z.infer<typeof lineSchema>;
export const lineName = (line: BankLine) => line.isOpening ? "Opening balance" : line.description ?? line.reference ?? "No description";
export const candidateKind = { ledgerLine: 0, payment: 1, paymentRun: 2 } as const;
const candidate = z.object({ kind: z.number(), ids: z.string().array(), date: z.string(), amount: z.number(), description: z.string(), reference: text, reasons: z.string().array() });
export type BankCandidate = z.infer<typeof candidate>;
export const suggestionSchema = z.object({ line: lineSchema, candidates: candidate.array(), isCertain: z.boolean() }).transform((value) => ({ ...value, id: value.line.id }));
export type BankSuggestion = z.infer<typeof suggestionSchema>;
export const ledgerLineSchema = z.object({ id: z.string(), entryId: z.string(), entryNumber: z.number(), date: z.string(), description: z.string(), reference: text, amount: z.number() });
export type LedgerLine = z.infer<typeof ledgerLineSchema>;
export const statementSchema = z.object({ id: z.string(), fileName: z.string(), format: z.number(), fromDate: z.string(), toDate: z.string(), opening: z.number(), closing: z.number(), newLines: z.number(), knownLines: z.number(), createdBy: text, createdAt: z.string() });
export type BankStatement = z.infer<typeof statementSchema>;
export const statementFormat = (format: number) => ["CSV", "MT940", "CAMT.053"][format] ?? "Other";
const columnsSchema = z.object({ date: z.number(), amount: maybeNumber, moneyIn: maybeNumber, moneyOut: maybeNumber, balance: maybeNumber, reference: maybeNumber, description: maybeNumber, dateFormat: text, decimalComma: z.boolean() });
export const statementPreviewSchema = z.object({ format: z.number(), headings: z.string().array().nullish().transform((value) => value ?? []), columns: columnsSchema.nullish().transform((value) => value ?? null), problem: text, fromDate: text, toDate: text, opening: maybeNumber, closing: maybeNumber,
  newLines: z.number(), knownLines: z.number(), lines: lineSchema.array().nullish().transform((value) => value ?? []) });
export type StatementPreview = z.infer<typeof statementPreviewSchema>;
export const bankMatchSchema = z.object({ id: z.string(), kind: z.number(), why: text, amount: z.number(), createdBy: text, createdAt: z.string(), undoneBy: text, undoneAt: text, undoReason: text, statementLines: lineSchema.array(), ledgerLines: ledgerLineSchema.array() });
export type BankMatch = z.infer<typeof bankMatchSchema>;
export const bankReportSchema = z.object({ bankAccountId: z.string(), bankAccount: z.string(), currency, asOf: z.string(), coveredTo: text, ledgerBalance: z.number(), ledgerValue: z.number(), statementBalance: z.number(), notAtBank: z.number(), notInBooks: z.number(), agrees: z.boolean(),
  ledgerOnly: ledgerLineSchema.array(), statementOnly: lineSchema.array(), blocked: text });
export type BankReport = z.infer<typeof bankReportSchema>;
export const agreementStatus = { waiting: 0, approved: 1, rejected: 2, reopened: 3 } as const;
export const agreementLabel = (status: number) => ["Awaiting approval", "Agreed", "Rejected", "Opened again"][status] ?? "Other";
export const agreementSchema = z.object({ id: z.string(), asOf: z.string(), ledgerBalance: z.number(), statementBalance: z.number(), status: z.number(), note: text, createdById: z.string(), createdBy: text, createdAt: z.string(), decidedBy: text, decidedAt: text, decisionReason: text, reopenReason: text, ledgerChanged: z.boolean() });
export type BankAgreement = z.infer<typeof agreementSchema>;

/** The sum of chosen lines, without a stray last digit. */
export const sumOf = (lines: readonly { amount: number }[]) => Number(lines.reduce((sum, line) => sum + line.amount, 0).toFixed(6));
export const bankViews = [{ view: "lines", label: "To match" }, { view: "matches", label: "Matched" }, { view: "statements", label: "Statements" }, { view: "agree", label: "Agree with the bank" }] as const;
export type BankView = (typeof bankViews)[number]["view"];
export const readBankView = (value: string | null): BankView => bankViews.find((item) => item.view === value)?.view ?? "lines";
export const reconciliationPath = (company: LedgerCompany, account: string) => `${ledgerPath("reconciliation", company.id)}&account=${encodeURIComponent(account)}`;
export const paymentRunPath = (company: string, id: string) => `${ledgerRoot}/payments/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

export const columnChoices = [["date", "Date"], ["description", "Description"], ["reference", "Reference"], ["amount", "Amount, in and out"], ["moneyIn", "Money in"], ["moneyOut", "Money out"], ["balance", "Balance after the line"]] as const;
export const dateFormats = [{ value: "dd/MM/yyyy", label: "Day first, 31/12/2026" }, { value: "MM/dd/yyyy", label: "Month first, 12/31/2026" }, { value: "yyyy-MM-dd", label: "Year first, 2026-12-31" }] as const;
const maybeAmount = z.number().nullable();
export const importFormSchema = z.object({ file: z.instanceof(File, { message: "Choose the file" }).nullable().refine((value): boolean => value !== null, "Choose the file"),
  date: option.nullable(), description: option.nullable(), reference: option.nullable(), amount: option.nullable(), moneyIn: option.nullable(), moneyOut: option.nullable(), balance: option.nullable(), dateFormat: option.nullable(), decimalComma: z.boolean(),
  opening: maybeAmount, closing: maybeAmount, coversTo: z.date().nullable() });
export type ImportFormValues = z.infer<typeof importFormSchema>;
