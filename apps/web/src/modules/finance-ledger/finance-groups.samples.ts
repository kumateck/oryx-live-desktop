import type { GroupReport, GroupRow } from "./lib/group-statements";
import { ledgerKeys } from "./lib/ledger";

// Example M of the group paper: a maker sells 1,000 packs that cost 6 to its distributor at 8, which sells 700 of them outside at 10. All names and amounts are invented.
export const everyKey = Object.values(ledgerKeys);
export const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; export const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
const books = { kind: 0, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [{ year: 2026, startDate: "2026-01-01" }], stockCostMethod: 0, stockCostMethodFixed: true };
export const maker = { ...books, id: "c1", legalName: "Practice Pharma", ledgerCurrency: dollar }; export const distributor = { ...books, id: "c2", legalName: "Practice Distribution", ledgerCurrency: dollar };
export const paged = (data: readonly object[]) => ({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });

const change = { id: "o1", date: "2026-01-02", share: 80, price: 8000, cost: 8000, postInBooks: true, reason: "Purchase agreement 12", status: 1, createdById: "u2", createdBy: "Ama Owusu", decidedBy: "Kofi Boateng", decisionReason: null };
export const parentChange = { ...change, id: "o0", date: "2026-01-01", share: 100, price: 0, cost: 0, postInBooks: false, reason: "The parent of the group" };
export const waitingChange = { ...change, id: "o2", date: "2026-06-01", share: 60, price: 3000, status: 0, reason: "Sale agreement 3", decidedBy: null };
export const group = { id: "g1", name: "Practice Group", currency: dollar, version: 0, practice: true, companies: [
  { companyId: "c1", name: "Practice Pharma", isParent: true, share: 100, ledgerCurrency: dollar, unmatchedAccounts: 0, changes: [parentChange] },
  { companyId: "c2", name: "Practice Distribution", isParent: false, share: 80, ledgerCurrency: dollar, unmatchedAccounts: 2, changes: [change, waitingChange] },
  { companyId: null, name: "A company you cannot open", isParent: false, share: null, ledgerCurrency: null, unmatchedAccounts: 0, changes: [] }] };

const heading = (label: string): GroupRow => ({ kind: 0, label, number: null, groupAccountId: null, line: null, companies: [], adjustments: null, amount: null, details: [] });
const figures = (kind: number, label: string, companies: number[], adjustments: number, number: string | null = null): GroupRow => ({ kind, label, number, groupAccountId: number ? `a${number}` : null, line: null, companies, adjustments, amount: companies.reduce((sum, item) => sum + item, adjustments), details: [] });
const account = (number: string, label: string, companies: number[], adjustments: number, inProfit = true): GroupRow => ({ ...figures(1, label, companies, adjustments, number),
  details: companies.flatMap((amount, index) => amount ? [{ companyId: `c${index + 1}`, accountId: `${number}-${index + 1}`, number, name: label, ledger: amount, amount, from: inProfit ? "2026-01-01" : null, to: "2026-01-31" }] : []) });
export const report: GroupReport = { groupId: "g1", group: "Practice Group", currency: dollar, from: "2026-01-01", to: "2026-01-31", calculatedAt: "2026-02-03T09:00:00Z", canPublish: true, problems: [],
  columns: [{ companyId: "c1", name: "Practice Pharma", share: 100, currency: dollar, closingRate: null }, { companyId: "c2", name: "Practice Distribution", share: 100, currency: dollar, closingRate: null }],
  profitAndLoss: [heading("Revenue"), account("4000", "Sales", [0, 7000], 0), account("4050", "Sales and income from group companies", [8000, 0], -8000), figures(3, "Total revenue", [8000, 7000], -8000), heading("Cost of sales"), account("5000", "Cost of sales", [-6000, -5600], 7400),
    figures(3, "Total cost of sales", [-6000, -5600], 7400), figures(2, "Gross profit", [2000, 1400], -600), figures(2, "Profit for the period", [2000, 1400], -600)],
  balanceSheet: [heading("Current assets"), account("1000", "Bank", [84000, 17000], 0, false), account("1170", "Owed by group companies", [8000, 0], -8000, false), account("1230", "Finished goods", [0, 2400], -600, false), figures(3, "Total current assets", [92000, 19400], -8600), figures(2, "Total assets", [92000, 19400], -8600)],
  adjustments: [{ kind: 6, label: "Sales, services and interest between two companies", companyId: "c1", otherCompanyId: "c2", lines: [{ groupAccountId: "a4050", line: null, number: "4050", label: "Sales and income from group companies", amount: 8000 }, { groupAccountId: "a5000", line: null, number: "5000", label: "Cost of sales", amount: -8000 }] },
    { kind: 8, label: "Profit on goods still in the group", companyId: "c1", otherCompanyId: "c2", lines: [{ groupAccountId: "a5000", line: null, number: "5000", label: "Cost of sales", amount: 600 }, { groupAccountId: "a1230", line: null, number: "1230", label: "Finished goods", amount: -600 }] }] };
/** The same report as a person sees it who may open only the maker. */
export const partReport: GroupReport = { ...report, columns: [...report.columns.slice(0, 1), { companyId: null, name: "A company you cannot open", share: null, currency: null, closingRate: null }],
  profitAndLoss: report.profitAndLoss.map((row) => ({ ...row, details: row.details.filter((item) => item.companyId === "c1") })), balanceSheet: report.balanceSheet.map((row) => ({ ...row, details: row.details.filter((item) => item.companyId === "c1") })),
  adjustments: report.adjustments.map((item) => ({ ...item, label: "With companies you cannot open", companyId: null, otherCompanyId: null })) };
export const problems = [{ code: 0, effect: 0, companyId: "c2", otherCompanyId: null, detail: "Choose a group account for: 6999 New cost." }, { code: 4, effect: 1, companyId: "c1", otherCompanyId: "c2", detail: "Not accepted by both companies yet: IC-0004." }, { code: 7, effect: 2, companyId: null, otherCompanyId: null, detail: "Entries wait for approval. It concerns a company you cannot open, so ask a person of that company." }];
export const version = { id: "r1", from: "2026-01-01", to: "2026-01-31", version: 2, status: 0, createdById: "u2", createdBy: "Ama Owusu", createdAt: "2026-02-03T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null };
export const publishedVersion = { ...version, id: "r0", version: 1, status: 1, decidedBy: "Kofi Boateng", decidedAt: "2026-02-02T09:00:00Z" };

export const rate = { id: "t1", kind: 0, date: "2026-01-31", baseCurrency: dollar, quoteCurrency: cedi, rate: 13, source: "Central bank", status: 0, createdById: "u2", createdBy: "Ama Owusu", decidedBy: null, decisionReason: null };
export const averageRate = { ...rate, id: "t2", kind: 1, date: "2026-01-01", rate: 12.5, status: 1, decidedBy: "Kofi Boateng" };
export const inflation = { currency: cedi, year: 2026, veryHigh: false, reason: "Below the level of the standard", decidedBy: "Kofi Boateng", decidedAt: "2026-01-31T10:00:00Z" };
export const accounts = [{ id: "a1000", number: "1000", name: "Bank", type: 0, place: 1, version: 0 }, { id: "a5000", number: "5000", name: "Cost of sales", type: 4, place: 6, version: 0 }, { id: "a6200", number: "6200", name: "Administration", type: 4, place: 8, version: 1 }];
export const matches = [{ accountId: "x1", number: "1000", name: "Bank", type: 0, groupAccountId: "a1000", suggestedId: null }, { accountId: "x2", number: "6200", name: "Administration", type: 4, groupAccountId: null, suggestedId: "a6200" }, { accountId: "x3", number: "6999", name: "New cost", type: 4, groupAccountId: null, suggestedId: null }];
export const balances = [{ claimCompany: "Practice Pharma", debtCompany: "Practice Distribution", currency: dollar, claim: 8000, debt: 8000, difference: 0, waiting: 1, waitingAmount: 250 }, { claimCompany: "A company you cannot open", debtCompany: "Practice Pharma", currency: cedi, claim: 1200, debt: 1000, difference: 200, waiting: 0, waitingAmount: 0 }];
export const groupEntry = { id: "e1", number: null, date: "2026-01-31", reason: "Fair value of the plant", company: "Practice Distribution", total: 100, status: 0, createdById: "u2", createdBy: "Ama Owusu", decidedBy: null, decisionReason: null, lines: [{ number: "6200", label: "Administration", debit: 100, credit: 0 }, { number: null, label: "Goodwill", debit: 0, credit: 100 }] };

export const dealing = { id: "d1", number: 1, kind: 0, date: "2026-01-10", dueDate: "2026-02-10", isClaim: true, otherCompany: "Practice Distribution", otherCompanyId: "c2", document: "INV-7", description: "Tablets for January", currency: dollar, amount: 8000, open: 5000, status: 2, preparedHere: true, cancelWaitsHere: null, createdById: "u2", version: 2,
  priceBasis: 2, agreement: "Supply agreement 4", costAccount: null, createdBy: "Ama Owusu", approvedBy: "Kofi Boateng", acceptedBy: "Esi Mensah", remark: null, answer: null, cancelDate: null, cancelReason: null, cancelAskedBy: null, cancelAskedById: null, cancelAcceptedBy: null,
  lots: [{ number: "TB-2601", itemName: "Example tablets", unit: "pack", quantity: 1000, amount: 8000 }], parts: [{ dealingId: "d2", number: 2, kind: 6, isClaim: true, date: "2026-01-20", amount: 3000 }], entries: [{ id: "n1", number: 14, status: 1 }] };
const plain = { ...dealing, lots: [], parts: [], entries: [], priceBasis: 0, document: null, agreement: null };
export const incoming = { ...plain, id: "d3", number: 3, kind: 1, isClaim: false, description: "Registration work", amount: 700, open: 0, status: 1, preparedHere: false, version: 1 };
export const paidForUs = { ...incoming, id: "d4", number: 4, kind: 4, description: "Freight paid for you", amount: 300 };
export const disputed = { ...plain, id: "d5", number: 5, kind: 1, description: "Laboratory tests", amount: 90, open: 0, status: 3, remark: "Which month?", version: 2 };
export const cancelling = { ...plain, id: "d6", number: 6, kind: 2, description: "Loan for the new line", amount: 1000, open: 1000, cancelWaitsHere: true, cancelDate: "2026-01-25", cancelReason: "Entered twice", cancelAskedBy: "Esi Mensah", cancelAskedById: "u3", version: 3 };
export const prepared = { ...plain, id: "d7", number: 7, kind: 3, description: "Interest of January", amount: 50, open: 0, status: 0, version: 0 };
export const owed = { ...plain, id: "d8", number: 8, kind: 1, isClaim: false, description: "Storage", amount: 400, open: 400, preparedHere: false };
export const dealings = [cancelling, prepared, disputed, paidForUs, incoming, dealing, owed];
export const stock = [{ lotId: "l1", number: "TB-2601", itemName: "Example tablets", unit: "pack", quantity: 1000 }];
