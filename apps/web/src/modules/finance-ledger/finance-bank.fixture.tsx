import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { rememberSession, stubBackend } from "@/test/backend";
import { BankAccountsPage } from "./components/bank-accounts-page";
import { BankDetailsPage } from "./components/bank-details-page";
import { CashPage } from "./components/cash-page";
import { PaymentFilesPage } from "./components/payment-files-page";
import { PaymentFormPage } from "./components/payment-form-page";
import { PaymentRunPage } from "./components/payment-run-page";
import { PaymentSettingsPage } from "./components/payment-settings-page";
import { PaymentsPage } from "./components/payments-page";
import { ReceiptsPage } from "./components/receipts-page";
import { ReconciliationPage } from "./components/reconciliation-page";
import { TransfersPage } from "./components/transfers-page";
import type { PayableChoice } from "./lib/payments";
import { ledgerKeys as k } from "./lib/ledger";

// What the tests of payments and of the bank share: invented records and a stand-in for the server.
HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};

export const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2027-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
export const account = { id: "a1", name: "Main account", bankName: "Example Bank", branch: "High Street", maskedNumber: "••••1122", swift: null, currency: dollar, ledgerAccountId: "l1", ledgerAccountNumber: "1000", ledgerAccountName: "Bank", paymentLimit: 500, dailyLimit: 800, newPaymentLimit: null, newDailyLimit: null, limitsAskedById: null, limitsAskedBy: null, status: 1, createdById: "someone", createdBy: "Kofi", decidedBy: "Ama", decisionReason: null, isClosed: false, version: 3 };
export const detail = { id: "d1", partyId: "s1", party: "Example Chemicals", method: 0, currency: dollar, bankName: "Example Bank", branch: null, swift: null, accountName: "Example Chemicals Ltd", maskedNumber: "••••4455", evidence: "Signed letter", calledPerson: null, calledOn: null, status: 0, createdById: "someone", createdBy: "Kofi", createdAt: "2026-12-01T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null, endedAt: null, endReason: null, usableFrom: null, warnings: [] as string[] };
export const choice: PayableChoice = { id: "i1", partyId: "s1", party: "Example Chemicals", accountName: "Suppliers", entryId: "e1", document: "INV-1", description: "Bill INV-1", date: "2026-11-01", dueDate: "2026-12-01", daysLate: 3, currency: dollar, open: 300, inPayments: 0, available: 300, holdId: null, holdReason: null, notMatched: 0, claims: 0, blocked: null };
export const payment = { id: "y1", number: "PAY000001-01", partyId: "s1", party: "Example Chemicals", currency: dollar, amount: 300, paidTo: "Example Bank, ••••4455", warning: null as string | null, status: 0, bankReference: null, paidOn: null, bankAmount: null, paidBy: null, paidEntryId: null, endReason: null, endedBy: null, returnedOn: null, returnedEntryId: null, items: [{ id: "i1", document: "INV-1", description: "Bill INV-1", dueDate: "2026-12-01", amount: 300 }] };
export const run = { id: "p1", number: 1, bankAccount: "Main account", bankAccountId: "a1", bankCurrency: dollar, payDate: "2026-12-02", method: 0, status: 0, payments: 1, unfinished: 1, totals: [{ currency: dollar, amount: 300 }], createdById: "someone", createdBy: "Kofi", createdAt: "2026-12-01T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null, fileFormat: null as number | null, accountFileFormat: null as number | null, fileHash: null as string | null, fileMadeAt: null as string | null, fileMadeBy: null, lines: [payment] };
const hold = { id: "h1", partyId: "s1", party: "Example Chemicals", document: null, isWholeSupplier: true, reason: "Quality claim open", createdBy: "Kofi", createdAt: "2026-12-01T09:00:00Z", releasedBy: null, releasedAt: null, releaseReason: null };
export const receipt = { id: "r1", date: "2026-12-01", partyId: "u1", party: "Example Hospital", bankAccount: "Main account", currency: dollar, method: 0, amount: 750, reference: "TT-88", entryId: "e7", entryNumber: 7, createdBy: "Kofi", returnedOn: null, returnReason: null };
const transfer = { id: "t1", from: "Main account", to: "Savings", sentOn: "2026-12-01", sentAmount: 100, sentCurrency: dollar, receivedOn: "2026-12-02", receivedAmount: 100, receivedCurrency: dollar, reference: "MOVE", sentEntryId: "e8", receivedEntryId: "e9", createdBy: "Kofi" };
export const line = { id: "n1", date: "2026-12-02", amount: -300, reference: "BNK-1", description: "TRANSFER EXAMPLE CHEMICALS", isOpening: false, matchId: null, explanation: null, explainedBy: null };
const book = { id: "g1", entryId: "e1", entryNumber: 11, date: "2026-12-01", description: "Payment PAY000001-01", reference: "PAY000001-01", amount: -300 };
const other = { ...book, id: "g2", entryNumber: 12, description: "Deposit one", amount: 40 };
export const candidate = { kind: 0, ids: ["g1"], date: "2026-12-01", amount: -300, description: "Entry 11, Payment PAY000001-01", reference: null, reasons: ["Same amount", "The name is in it"] };
export const suggestions = [{ line, candidates: [candidate], isCertain: true }, { line: { ...line, id: "n2", amount: 100, description: "DEPOSIT" }, candidates: [], isCertain: false }, { line: { ...line, id: "n3", amount: -5, description: "MONTHLY FEE" }, candidates: [], isCertain: false }];
export const report = { bankAccountId: "a1", bankAccount: "Main account", currency: dollar, asOf: "2026-12-02", coveredTo: "2026-12-02", ledgerBalance: 700, ledgerValue: 700, statementBalance: 995, notAtBank: -300, notInBooks: -5, agrees: true, ledgerOnly: [book], statementOnly: [{ ...line, id: "n3", amount: -5, description: "MONTHLY FEE", explanation: "Asked the bank" }], blocked: null as string | null };
export const agreement = { id: "k1", asOf: "2026-11-30", ledgerBalance: 700, statementBalance: 700, status: 0, note: null, createdById: "someone", createdBy: "Kofi", createdAt: "2026-12-01T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null, reopenReason: null, ledgerChanged: false };
const week = (start: string, closing: number) => ({ start, in: 100, outInPayments: 0, outDue: 300, closing });
const cash = { asOf: "2026-12-02", accounts: [{ id: "a1", name: "Main account", currency: dollar, ledgerBalance: 700, statementBalance: 995, statementDate: "2026-12-02", paymentsUnderWay: 300, available: 400, reconciledTo: "2026-11-30" }], currencies: [{ currency: dollar, balance: 700, notMatchedFromCustomers: 25, notMatchedWithSuppliers: 0, lateFromCustomers: 50, lateToSuppliers: 0, laterIn: 0, laterOut: 0, weeks: [week("2026-11-30", 500), week("2026-12-07", -40)] }] };
export const preview = { format: 0, headings: ["Date", "Text", "Amount", "Balance"], columns: { date: 1, description: 2, reference: null, amount: 3, moneyIn: null, moneyOut: null, balance: 4, dateFormat: "yyyy-MM-dd", decimalComma: false }, problem: null as string | null, fromDate: "2026-12-01", toDate: "2026-12-02", opening: 1000, closing: 995, newLines: 1, knownLines: 2, lines: [{ ...line, amount: -5, description: "MONTHLY FEE" }] };

const asked = { status: 0, isInUse: false, createdById: "someone", createdBy: "Kofi", createdAt: "2026-12-01T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null };
export const settings = { newBankDetailDays: 3, newBankDetailWarningDays: 30, rateDifferencePercent: 20, matchDaysBefore: 120, matchDaysAfter: 7, forecastWeeks: 13, reconciledWithinDays: 45, receiptsNeedApproval: false, transfersNeedApproval: false, approverMayConfirm: true };
export const newSettings = { ...asked, id: "v1", ...settings, newBankDetailDays: 7, receiptsNeedApproval: true, before: settings };
export const fileSetup = { ...asked, id: "f1", format: 0, columns: [{ field: 7, heading: "Beneficiary account" }, { field: 9, heading: "Sum" }], separator: ";", dateFormat: "dd/MM/yyyy", hasHeadings: true, messageVersion: null as string | null, example: "Beneficiary account;Sum\r\n0012345678;1250.00\r\n" };
export const moneyRequest = { id: "w1", date: "2026-12-01", party: "Example Hospital" as string | null, bankAccount: "Main account", currency: dollar, amount: 750, toBankAccount: null as string | null, toCurrency: null as object | null, receivedAmount: null as number | null, reference: "TT-90", status: 0, createdById: "someone", createdBy: "Kofi", createdAt: "2026-12-01T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null };

interface Call { method: string; path: string; query: Record<string, string>; body: object | null }
interface Answers { refuse?: string; accounts?: object[]; details?: object[]; run?: object; same?: boolean; suggestions?: object[]; report?: object; agreements?: object[]; preview?: object; settings?: object; fileSetups?: object[]; waits?: boolean; waiting?: object[] }
export function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = []; const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  const reads: Record<string, () => Response> = {
    companies: () => Response.json([company]), currencies: () => Response.json([dollar]), "bank-accounts": () => Response.json(answers.accounts ?? [account]), "bank-accounts/a1/number": () => Response.json({ accountNumber: "0099001122" }), "bank-details": () => page(answers.details ?? [detail]),
    accounts: () => Response.json([{ id: "l1", number: "1000", name: "Bank", type: 0, role: 0, control: null, group: 1, isClosed: false, version: 1 }]), parties: () => page([{ id: "s1", name: "Example Chemicals", paymentDays: 30, version: 1 }, { id: "u1", name: "Example Hospital", paymentDays: 30, version: 1 }]),
    "payment-choices": () => page([choice, { ...choice, id: "i2", document: "INV-2", blocked: "On hold: quality claim", holdId: "h1" }]), "payment-holds": () => page([hold]), "payment-runs": () => page([run]), "payment-runs/p1": () => Response.json(answers.run ?? run),
    receipts: () => page([receipt]), "bank-transfers": () => page([transfer]), "bank-accounts/a1/lines": () => page(answers.suggestions ?? suggestions), "bank-accounts/a1/ledger-lines": () => page([other, { ...other, id: "g3", entryNumber: 13, description: "Deposit two", amount: 60 }]),
    "bank-accounts/a1/matches": () => page([{ id: "m1", kind: 1, why: "Same amount", amount: -300, createdBy: "Kofi", createdAt: "2026-12-02T09:00:00Z", undoneBy: null, undoneAt: null, undoReason: null, statementLines: [line], ledgerLines: [book] }]), "bank-accounts/a1/statements": () => page([]),
    "bank-accounts/a1/report": () => Response.json(answers.report ?? report), "bank-accounts/a1/reconciliations": () => page(answers.agreements ?? [agreement]), "bank-reconciliations/k1/report": () => Response.json(report), "cash-position": () => Response.json(cash),
    "payment-settings": () => Response.json(answers.settings ?? { ...settings, versions: [newSettings] }), "bank-accounts/a1/file-setups": () => Response.json(answers.fileSetups ?? [fileSetup]), "waiting-receipts": () => page(answers.waiting ?? [moneyRequest]), "waiting-bank-transfers": () => page(answers.waiting ?? [{ ...moneyRequest, party: null, toBankAccount: "Savings", toCurrency: dollar, receivedAmount: 750 }]),
  };
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/"; if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body: input.body ? await input.clone().json() : null });
    if (input.method === "GET") return reads[path]?.() ?? new Response(null, { status: 404 });
    if (answers.refuse) return Response.json({ errors: [{ code: "FinanceLedger.Refused", description: answers.refuse }] }, { status: 409 });
    if (path.endsWith("/bank-file")) return Response.json({ fileName: "PAY000001.csv", content: "Zahlung é\r\n", hash: "ab" }); if (path.endsWith("/bank-file/check")) return Response.json({ same: answers.same ?? true }); if (path.endsWith("/preview")) return Response.json(answers.preview ?? preview);
    if (path === "receipts" || path === "bank-transfers") return Response.json({ id: "new1", waits: answers.waits ?? false });
    return Response.json("new1");
  });
  const pages = { "bank-accounts": <BankAccountsPage />, "bank-details": <BankDetailsPage />, "payment-settings": <PaymentSettingsPage />, "payment-files": <PaymentFilesPage />, payments: <PaymentsPage />, "payments/new": <PaymentFormPage />, "payments/:id": <PaymentRunPage />, receipts: <ReceiptsPage />, "bank-transfers": <TransfersPage />, reconciliation: <ReconciliationPage />, cash: <CashPage /> };
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: Object.entries(pages).map(([path, element]) => ({ path: `/finance-ledger/${path}`, element })) }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
export const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
export const all: string[] = Object.values(k);
export const without = (key: string) => all.filter((item) => item !== key);
