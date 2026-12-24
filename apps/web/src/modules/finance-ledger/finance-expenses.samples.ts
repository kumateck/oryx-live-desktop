import { ledgerKeys as k } from "./lib/ledger";

/** Invented answers of the server for the expense pages. Every name in them is made up. */
export const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; export const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
export const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: cedi, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2020-01-01", lastDate: "2035-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
export const receipt = { id: "r1", name: "fuel.pdf", contentType: "application/pdf", size: 2048 };
export const document = { id: "d1", kind: 0, number: "EXP-0007", status: 1, date: "2026-01-12", title: "Visit to the Kumasi depot", who: "Ada Mensah", totals: [{ currency: cedi, amount: 640 }, { currency: dollar, amount: 25 }], createdBy: "Ada Mensah", createdById: "maker", createdAt: "2026-01-13T09:00:00Z", dueDate: null, paidOn: null, open: null, settled: null };
export const line = { order: 1, date: "2026-01-12", categoryId: "fuel", category: "Fuel and transport", projectId: null, project: null, description: "Diesel for the van", currency: cedi, amount: 400, merchant: "Depot Station", receiptNumber: "4471", receipt, noReceiptReason: null, allowanceId: null, allowance: null, allowanceIsTaxed: false,
  toDate: null, days: null, spreadMonths: null, spreadFrom: null, account: "6100 Travel" };
export const trip = { ...line, order: 2, categoryId: "travel", category: "Travel", description: "Two days in Kumasi", amount: 240, merchant: null, receiptNumber: null, receipt: null, allowanceId: "a1", allowance: "Kumasi", allowanceIsTaxed: true, toDate: "2026-01-13", days: 2 };
export const abroad = { ...line, order: 3, description: "Visa fee", currency: dollar, amount: 25, receipt: null, noReceiptReason: "The office gives none" };
export const detail = { ...document, version: 3, ledgerCurrency: cedi, employeeId: "e1", isOwnWork: false, isMine: false, document: null, serviceMemo: null, boxId: null, box: null, advanceId: null, advance: null, prepaidId: null, projectId: null, project: null, account: null, expected: null, receipt: null, decidedBy: null, decidedAt: null,
  decisionReason: null, paidBy: null, warnings: [] as object[], acceptedWarnings: [], waitReason: null, entry: null, lines: [line, trip, abroad] as object[] };
export const warnings = [{ key: "receipt-twice:1", code: 0, line: 1, detail: "The same receipt was used on EXP-0003 of Kofi Boateng." }, { key: "old:3", code: 5, line: 3, detail: "The cost is 95 days old. The oldest allowed is 60." }];
export const advance = { ...detail, id: "d2", kind: 1, number: "ADV-0002", status: 2, title: "Audit trip", totals: [{ currency: cedi, amount: 1000 }], dueDate: "2026-01-31", open: null, lines: [] };
export const paidAdvance = { ...advance, paidOn: "2026-01-10", paidBy: "Kofi Boateng", open: 450, settled: false };
export const bill = { ...detail, id: "d5", kind: 7, number: "BIL-0004", title: "Insurance of the plant", who: "Shield Insurance", totals: [{ currency: cedi, amount: 12000 }], document: "INV-88", dueDate: "2026-02-11", receipt: { ...receipt, name: "insurance.pdf" }, lines: [{ ...line, description: "Fire and theft", category: "Insurance", amount: 12000, spreadMonths: 12, spreadFrom: "2026-01-01", receipt: null }] };
export const count = { ...detail, id: "d4", kind: 6, number: "CNT-0001", title: "Count of Front office", who: "Yaw Darko", box: "Front office", boxId: "b1", totals: [{ currency: cedi, amount: 480 }], expected: 500, lines: [] };
export const box = { id: "b1", name: "Front office", currency: cedi, fixedAmount: 1000, paymentLimit: 200, keeperId: "u9", keeper: "Yaw Darko", isClosed: false, version: 2, inBooks: 520, ledger: 520, notInBooks: -20, inBox: 500, lastCount: "2026-01-09" };
export const prepaid = { id: "p1", name: "Fire and theft", supplier: "Shield Insurance", documentId: "d5", document: "BIL-0004", account: "6400 Insurance", project: null, firstMonth: "2026-01-01", months: 12, total: 12000, used: 1000, left: 11000, isStopped: false };
export const project = { id: "j1", code: "RD-01", name: "New syrup", rndProjectId: null, rndProject: null, budget: 5000, spentBefore: 1500, capitaliseFrom: null, capitalAccount: null, isClosed: false, version: 1, cost: 4000, expensed: 4000, capital: 0 };
export const types = [{ id: "fuel", name: "Fuel and transport", accountId: "x1", account: "6100 Travel", itemLimit: 500, monthLimit: 2000, neverCapitalise: false, isClosed: false, version: 1 }, { id: "training", name: "Training", accountId: "x2", account: "6200 Staff training", itemLimit: null, monthLimit: null, neverCapitalise: true, isClosed: false, version: 1 }];
export const allowance = { id: "a1", place: "Kumasi", level: null as number | null, currency: cedi, dailyAmount: 120, isTaxed: true, fromDate: "2026-01-01", status: 1, createdById: "maker", createdBy: "Ada Mensah", decidedBy: "Kofi Boateng", decisionReason: null };
export const rules = { fromDate: "2026-01-01", receiptFrom: 20, oldestDays: 60, advanceDays: 14, longestAdvanceDays: 90, advanceLimit: null as number | null, reminderDays: 7, longestTripDays: 60, longestBillDays: 365, mostSpreadMonths: 24, cashDifferenceAccountId: "x3", cashDifferenceAccount: "6900 Cash differences", advanceRate: 0, assetFrom: null as number | null,
  limits: [{ of: "fuel", one: 500, month: 2000 }, { of: "b1", one: 200, month: null }] as object[], reason: "First rules" as string | null, basedOn: null as string | null };
export const change = { ...rules, id: "s2", status: 1, createdById: "maker", createdBy: "Ada Mensah", createdAt: "2026-01-02T09:00:00Z", decidedBy: "Kofi Boateng", decidedAt: "2026-01-03T09:00:00Z", decisionReason: null as string | null, before: { ...rules, oldestDays: 90, limits: [] } as object | null };
export const waiting = { ...change, id: "s3", status: 0, fromDate: "2026-03-01", advanceLimit: 5000, limits: [{ of: "fuel", one: 650, month: 2000 }, { of: "b1", one: 200, month: null }], reason: "Fuel costs more", decidedBy: null, decidedAt: null, before: rules };
export const ruleState = { inUse: change, next: null as object | null, waiting: null as object | null };
export const accounts = [{ id: "x0", name: "1500 Assets being built", type: 0 }, { id: "x1", name: "6100 Travel", type: 4 }, { id: "x2", name: "6200 Staff training", type: 4 }, { id: "x3", name: "6900 Cash differences", type: 4 }, { id: "x4", name: "8000 Other income", type: 3 }];
export const choices = { ledgerCurrency: cedi, currencies: [cedi, dollar], categories: types, allowances: [allowance], projects: [{ id: "j1", name: "RD-01 New syrup", symbol: null }], me: { id: "e1", name: "Ada Mensah", symbol: null } as object | null, myLevel: 1 as number | null, receiptFrom: 20, mostSpreadMonths: 24 };
export const moves = [{ id: "m1", entryId: "n1", entryNumber: 41, date: "2026-01-12", description: "Paper and stamps", account: "6300 Office", category: "Office supplies", currencyAmount: -80, currency: "GH₵", amount: -80 }];
export const balances = { asOf: "2026-01-31", currency: cedi, agrees: false, rows: [{ use: 75, accounts: "2300 Owed to staff", records: 640, byHand: 0, ledger: 640, waiting: 0, agrees: true }, { use: 77, accounts: "1010 Petty cash", records: 520, byHand: 10, ledger: 500, waiting: 1, agrees: false }] };
export const everyKey = Object.values(k);

const list = (rows: readonly object[]) => ({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length, numberOfPagesToShow: 1, startPageIndex: 1, stopPageIndex: 1 });
/** What the server answers to a read, by the address after the company. Undefined when no page asks for it. */
export function expenseRead(path: string): object | undefined {
  const books: Readonly<Record<string, readonly object[]>> = { "my-expenses": [{ ...document, status: 0, number: "EXP-0009", id: "mine" }, paidAdvance], "expense-claims": [document, { ...document, id: "d9", number: "EXP-0006", status: 2, settled: false }], "staff-advances": [paidAdvance, { ...advance, id: "d3", number: "ADV-0003" }],
    "staff-advance-returns": [], "petty-cash-documents": [count], "service-bills": [bill], "prepaid-ends": [], "project-decisions": [] };
  const book = books[path]; if (book) return list(book);
  if (path === "expense-settings/history") return list([waiting, change]);
  if (/\/history$/.test(path)) return list(moves);
  switch (path) {
    case "expense-choices": return choices; case "expense-accounts": return accounts; case "expense-categories": return types; case "expense-settings": return ruleState; case "travel-allowances": return list([{ ...allowance, id: "a2", place: "Accra", status: 0, isTaxed: false }, { ...allowance, id: "a3", level: 2, dailyAmount: 200 }, allowance]);
    case "expense-balances": return balances; case "expense-employees": return [{ id: "e2", name: "Kofi Boateng", symbol: "QC Analyst" }]; case "service-bill-memos": return [{ id: "s1", number: "SM-12", provider: "Cool Air", agreed: 900, currency: cedi }];
    case "petty-cash": return [box]; case "petty-cash-keepers": return [{ id: "u9", name: "Yaw Darko", symbol: null }]; case "prepaid-costs": return list([prepaid]); case "projects": return list([project]); case "projects/j1": return { ...project, byType: [{ category: "Laboratory supplies", account: "6500 Research", isAsset: false, amount: 4000 }] };
    case "project-research-options": return [{ id: "q1", name: "Syrup study", symbol: "RND-3" }]; case "parties": return list([{ id: "v1", name: "Shield Insurance", paymentDays: 30, version: 1 }]);
    case "my-expenses/mine": return { ...detail, id: "mine", number: "EXP-0009", status: 0, createdById: "258da105-a506-44a9-8ff5-8d005a54f294", isOwnWork: true, isMine: true }; case "my-expenses/d2": case "staff-advances/d2": return paidAdvance; case "staff-advances/d3": return { ...advance, id: "d3", number: "ADV-0003" };
    case "expense-claims/d1": return { ...detail, warnings }; case "service-bills/d5": return bill; case "petty-cash-documents/d4": return count;
    default: return undefined;
  }
}
