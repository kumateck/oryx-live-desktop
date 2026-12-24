// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ExcelJS from "exceljs";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { createReportWorkbook } from "@/shared/reports/export-workbook";
import type { ReportBook } from "@/shared/reports/report-data";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { MovementsPage } from "./components/movements-page";
import { StatementsPage } from "./components/statements-page";
import { companySchema, ledgerKeys as k } from "./lib/ledger";
import { previousMonthEnd, previousPeriod, readChoice, statementAmount, yearStart } from "./lib/statements";

const saved = vi.hoisted(() => ({ books: [] as { book: ReportBook; actor: string | null }[] }));
vi.mock("@/shared/reports/export-workbook", async (original) => ({ ...await original<typeof import("@/shared/reports/export-workbook")>(), exportReportWorkbook: async (book: ReportBook, actor: string | null) => { saved.books.push({ book, actor }); } }));

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); saved.books = []; });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1,
  periods: [{ year: 2026, startDate: "2026-02-01" }, { year: 2026, startDate: "2026-01-01" }] };
const heading = (label: string) => ({ kind: 0, label, accountId: null, number: null, amount: null, comparison: null });
const account = (accountId: string, number: string, label: string, amount: number, comparison: number) => ({ kind: 1, label, accountId, number, amount, comparison });
const result = (label: string, amount: number, comparison: number, kind = 2) => ({ kind, label, accountId: null, number: null, amount, comparison });
const profitRows = [heading("Revenue"), account("sales", "4000", "Product sales", 9000, 0), result("Total revenue", 9000, 0, 3), heading("Cost of sales"), account("cost", "5000", "Cost of goods", -4665, -120.5), result("Total cost of sales", -4665, -120.5, 3), result("Gross profit", 4335, -120.5),
  heading("Other operating income"), account("gain", "4900", "Exchange gain", 36, 0), result("Total other operating income", 36, 0, 3), result("Operating profit", 4371, -120.5), result("Profit for the period", 4371, -120.5)];
const balanceRows = [heading("Current assets"), account("bank", "1000", "Main bank", 25151, 20000), result("Total current assets", 25151, 20000, 3), result("Total assets", 25151, 20000), heading("Equity"), account("capital", "3000", "Owners' capital", 20000, 20000),
  { ...account("", "", "Profit for the year to date", 4371, 0), accountId: null, number: null }, result("Total equity", 24371, 20000, 3), result("Total liabilities", 780, 0), result("Total equity and liabilities", 25151, 20000)];
const trial = { asOf: "2026-02-28", currency: dollar, totalDebit: 25151, totalCredit: 25151, lines: [{ accountId: "bank", number: "1000", name: "Main bank", type: 0, debit: 25151, credit: 0 }, { accountId: "capital", number: "3000", name: "Owners' capital", type: 2, debit: 0, credit: 20000 }] };
const line = { id: "m1", entryId: "e1", entryNumber: 7, date: "2026-02-10", reason: "Goods delivered to a customer", note: "Two shippers", sourceType: 10, sourceReference: "DN-4", debit: 0, credit: 9000, balance: -9000 };
const movements = { account: { id: "sales", number: "4000", name: "Product sales", type: 3 }, currency: dollar, opening: 0, debit: 100, credit: 9100, closing: -9000, data: [line, { ...line, id: "m2", entryId: "e2", entryNumber: 8, reason: "Typed by hand", note: null, sourceType: null, sourceReference: null, debit: 100, credit: 0, balance: -8900 }], pageIndex: 1, pageCount: 2, totalRecordCount: 25 };

function open(address: string, permissions: string[], { ungrouped = 0, refuse = false } = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: { path: string; query: Record<string, string> }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); const query = Object.fromEntries(url.searchParams);
    calls.push({ path, query });
    if (path === "companies") return Response.json([company]);
    if (refuse) return Response.json({ errors: [{ code: "FinanceLedger.StatementDates", description: "The first day must not be after the last." }] }, { status: 400 });
    const sheet = { kind: 2, from: null, to: query.asOf ?? query.to, compareFrom: null, compareTo: query.compareAsOf ?? query.compareTo ?? null, currency: dollar, ungroupedAccounts: ungrouped, rows: balanceRows };
    const profit = { ...sheet, kind: 1, from: query.from, to: query.to, compareFrom: query.compareFrom ?? null, compareTo: query.compareTo ?? null, rows: profitRows };
    if (path === "statements/profit-and-loss") return Response.json(profit);
    if (path === "statements/balance-sheet") return Response.json(sheet);
    if (path === "trial-balance") return Response.json(trial);
    if (path === "statements/export") return Response.json({ company: "Practice Pharma", notice: "Preview, not official books", exportedAt: "2026-03-01T09:00:00Z", exportedBy: "Ada Mensah", ...(query.kind === "0" ? { trialBalance: trial } : { statement: query.kind === "1" ? profit : sheet }) });
    if (path === "accounts/sales/movements") return Response.json({ ...movements, pageIndex: Number(query.page) });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/statements", element: <StatementsPage /> }, { path: "/finance-ledger/accounts/:id/movements", element: <MovementsPage /> }, { path: "/finance-ledger/entries/:id", element: <p>Entry page</p> }] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, last: (path: string) => calls.filter((call) => call.path === path).at(-1)?.query };
}
const days = "from=2026-01-01&to=2026-02-28";
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const row = async (name: RegExp) => within(await screen.findByRole("row", { name }));

it("shows the profit and loss first, with costs in brackets and results in bold", async () => {
  const { last } = open(`/statements?company=c1&${days}`, [k.viewStatements]);
  const table = within(await screen.findByRole("table", { name: "Profit and loss" }));
  expect(last("statements/profit-and-loss")).toEqual({ from: "2026-01-01", to: "2026-02-28" });
  expect(table.getByText("($ 4,665.00)", { selector: "tr:nth-child(5) td" })).toBeTruthy();
  expect((await row(/^Gross profit/)).getByText("$ 4,335.00")).toBeTruthy(); expect(screen.getByRole("row", { name: /^Gross profit/ }).className).toContain("font-bold");
  expect(table.getAllByRole("columnheader").map((item) => item.textContent)).toContain("Revenue"); expect(screen.queryByText("$ 120.50")).toBeNull();
  expect(screen.getByText("Preview, not official books")).toBeTruthy(); expect(screen.queryByText(/no place in the statements/)).toBeNull();
});

it("writes the dates into the address so a link opens the same statement", async () => {
  const { router, last } = open("/statements", [k.viewStatements]);
  await screen.findByRole("table", { name: "Profit and loss" });
  const params = new URLSearchParams(router.state.location.search);
  expect(params.get("company")).toBe("c1"); expect(params.get("view")).toBe("profit-and-loss"); expect(params.get("from")).toBe("2026-01-01"); expect(params.get("to")).toBe(last("statements/profit-and-loss")?.to);
});

it("moves between the three views on the same day", async () => {
  const { router, last } = open(`/statements?company=c1&${days}`, [k.viewStatements]);
  await click("Balance sheet"); await screen.findByRole("table", { name: "Balance sheet" });
  expect(last("statements/balance-sheet")).toEqual({ asOf: "2026-02-28" }); expect(screen.queryByRole("button", { name: "From" })).toBeNull();
  expect((await row(/^Total equity and liabilities/)).getByText("$ 25,151.00")).toBeTruthy(); expect((await row(/^Profit for the year to date/)).queryByRole("link")).toBeNull();
  await click("Trial balance"); expect(await screen.findByText(/Total debit \$ 25,151.00 · Total credit \$ 25,151.00/)).toBeTruthy(); expect(last("trial-balance")).toEqual({ asOf: "2026-02-28" });
  expect(screen.queryByRole("combobox", { name: "Compare with" })).toBeNull();
  await click("Profit and loss"); await screen.findByRole("table", { name: "Profit and loss" }); expect(new URLSearchParams(router.state.location.search).get("from")).toBe("2026-01-01");
});

it("compares with the period before or with chosen dates", async () => {
  const user = userEvent.setup(); const { router, last } = open(`/statements?company=c1&${days}`, [k.viewStatements]);
  const compare = async (name: string) => { await user.click(await screen.findByRole("combobox", { name: "Compare with" })); await user.click(await screen.findByRole("option", { name })); };
  await compare("The period just before");
  await waitFor(() => expect(last("statements/profit-and-loss")).toEqual({ from: "2026-01-01", to: "2026-02-28", compareFrom: "2025-11-01", compareTo: "2025-12-31" }));
  expect((await row(/^Gross profit/)).getByText("($ 120.50)")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Compare from" })).toBeNull();
  await compare("Chosen dates"); expect(await screen.findByRole("button", { name: "Compare from" })).toBeTruthy(); expect(router.state.location.search).toContain("compareFrom=2025-11-01&compareTo=2025-12-31");
  await compare("Nothing"); await waitFor(() => expect(screen.queryByText("($ 120.50)")).toBeNull()); cleanup();
  const sheet = open(`/statements?company=c1&view=balance-sheet&to=2026-02-28&compare=previous`, [k.viewStatements]);
  await screen.findByRole("table", { name: "Balance sheet" }); expect(sheet.last("statements/balance-sheet")).toEqual({ asOf: "2026-02-28", compareAsOf: "2026-01-31" });
});

it("says when accounts have no place, with the way to them only for those who may open it", async () => {
  open(`/statements?company=c1&${days}`, [k.viewStatements], { ungrouped: 2 });
  expect(await screen.findByText(/2 accounts have no place in the statements yet/)).toBeTruthy(); expect(screen.queryByRole("link", { name: "Open accounts" })).toBeNull(); cleanup();
  open(`/statements?company=c1&${days}`, [k.viewStatements, k.viewAccounts], { ungrouped: 1 });
  expect((await screen.findByRole("link", { name: "Open accounts" })).getAttribute("href")).toBe("/finance-ledger/accounts?company=c1"); expect(screen.getByText(/1 account has no place/)).toBeTruthy();
});

it("shows the server's reason when the dates are refused", async () => {
  open(`/statements?company=c1&${days}`, [k.viewStatements], { refuse: true }); expect(await screen.findByText("The first day must not be after the last.")).toBeTruthy();
});

it("leads from an account to its lines and back, only for people who may read entries", async () => {
  const user = userEvent.setup();
  for (const view of ["profit-and-loss", "balance-sheet", "trial-balance"]) {
    open(`/statements?company=c1&view=${view}&${days}`, [...Object.values(k)].filter((key) => key !== k.viewEntries));
    expect(await screen.findByText(view === "profit-and-loss" ? "Product sales" : "Main bank")).toBeTruthy(); expect(within(screen.getByRole("table")).queryByRole("link")).toBeNull(); cleanup();
  }
  const { router, last } = open(`/statements?company=c1&${days}&compare=previous`, [k.viewStatements, k.viewEntries]);
  await user.click(await screen.findByRole("link", { name: "Product sales" }));
  expect(await screen.findByRole("heading", { name: "4000 Product sales" })).toBeTruthy(); expect(last("accounts/sales/movements")).toEqual({ from: "2026-01-01", to: "2026-02-28", page: "1", pageSize: "20" });
  expect(screen.getByText("Closing balance").nextSibling?.textContent).toBe("($ 9,000.00)"); expect(screen.getByText("Opening balance").nextSibling?.textContent).toBe("$ 0.00");
  expect(screen.getByText("Goods delivered")).toBeTruthy(); expect(screen.getByText("DN-4")).toBeTruthy(); expect(screen.getByRole("link", { name: "Entry 7" }).getAttribute("href")).toBe("/finance-ledger/entries/e1?company=c1");
  await user.click(screen.getByRole("button", { name: /next page/i })); await waitFor(() => expect(last("accounts/sales/movements")?.page).toBe("2"));
  await user.click(screen.getByRole("link", { name: "Back to the statement" })); await screen.findByRole("table", { name: "Profit and loss" });
  expect(new URLSearchParams(router.state.location.search).get("compare")).toBe("previous");
  await user.click(await screen.findByRole("link", { name: "Product sales" })); await user.click(await screen.findByRole("link", { name: "Entry 7" })); expect(await screen.findByText("Entry page")).toBeTruthy();
});

it("opens a shared lines address without a statement to go back to for people without that key", async () => {
  open(`/accounts/sales/movements?company=c1&${days}`, [k.viewEntries]); await screen.findByRole("heading", { name: "4000 Product sales" }); expect(screen.queryByRole("link", { name: "Back to the statement" })).toBeNull(); cleanup();
  open(`/accounts/sales/movements?company=c1&${days}`, [k.viewEntries, k.viewStatements]); expect((await screen.findByRole("link", { name: "Back to the statement" })).getAttribute("href")).toContain("view=profit-and-loss");
});

it("exports the shown statement only with its own key", async () => {
  const denied = open(`/statements?company=c1&${days}`, [...Object.values(k)].filter((key) => key !== k.exportStatements));
  await screen.findByRole("table", { name: "Profit and loss" }); expect(screen.queryByRole("button", { name: "Export Excel" })).toBeNull(); expect(denied.last("statements/export")).toBeUndefined(); cleanup();
  for (const [view, query] of [["profit-and-loss", { kind: "1", from: "2026-01-01", to: "2026-02-28", compareFrom: "2025-11-01", compareTo: "2025-12-31" }], ["balance-sheet", { kind: "2", to: "2026-02-28", compareTo: "2026-01-31" }], ["trial-balance", { kind: "0", to: "2026-02-28" }]] as const) {
    saved.books = []; const { last } = open(`/statements?company=c1&view=${view}&${days}&compare=previous`, [k.viewStatements, k.exportStatements]);
    await click("Export Excel"); await waitFor(() => expect(saved.books).toHaveLength(1)); expect(last("statements/export")).toEqual(query); cleanup();
  }
});

it("puts the notice, company, dates, currency, person and time inside the file", async () => {
  open(`/statements?company=c1&${days}&compare=previous`, [k.viewStatements, k.exportStatements]);
  await click("Export Excel"); await waitFor(() => expect(saved.books).toHaveLength(1));
  const file = saved.books[0]; if (!file) throw new Error("Nothing was exported");
  const workbook = new ExcelJS.Workbook(); await workbook.xlsx.load(await createReportWorkbook(file.book, file.actor));
  const words = workbook.worksheets.map((sheet) => { const cells: string[] = []; sheet.eachRow((item) => item.eachCell((cell) => { cells.push(cell.text); })); return cells.join("|"); });
  for (const sheet of words) for (const part of ["Preview, not official books", "Practice Pharma", "US Dollar ($)", "Ada Mensah", "2026"]) expect(sheet).toContain(part);
  const statement = workbook.worksheets[1]; const cost = statement?.getColumn(2).values.findIndex((value) => value === "Cost of goods") ?? 0; const cell = statement?.getCell(cost, 3);
  expect(cell?.value).toBe(-4665); expect(cell?.numFmt).toBe("#,##0.00;(#,##0.00)");
  const gross = statement?.getColumn(2).values.findIndex((value) => value === "Gross profit") ?? 0; expect(statement?.getCell(gross, 3).font.bold).toBe(true);
});

it("keeps statement dates and amounts exact", () => {
  const books = companySchema.parse(company); const read = (address: string) => readChoice(new URLSearchParams(address), books, new Date(2026, 6, 15));
  expect(statementAmount(-4260, "$")).toBe("($ 4,260.00)"); expect(statementAmount(36, "$")).toBe("$ 36.00"); expect(statementAmount(0, "$")).toBe("$ 0.00"); expect(statementAmount(null, "$")).toBe("");
  expect(previousPeriod("2026-07-01", "2026-07-31")).toEqual({ from: "2026-06-01", to: "2026-06-30" }); expect(previousPeriod("2026-03-10", "2026-03-19")).toEqual({ from: "2026-02-28", to: "2026-03-09" });
  expect(previousMonthEnd("2026-03-31")).toBe("2026-02-28"); expect(previousMonthEnd("2026-01-05")).toBe("2025-12-31");
  expect(yearStart(books, "2025-05-01")).toBe("2026-01-01"); expect(yearStart({ ...books, periods: [...books.periods, { year: 2027, startDate: "2027-01-01" }] }, "2028-05-01")).toBe("2027-01-01");
  expect(read("")).toMatchObject({ view: "profit-and-loss", from: "2026-01-01", to: "2026-07-15", compare: "none" });
  expect(read("from=2026-02-31&to=2026-03-31&compare=dates")).toMatchObject({ from: "2026-01-01", to: "2026-03-31", compareFrom: "2025-10-01", compareTo: "2025-12-31" });
  expect(read("from=2026-05-01&to=2026-03-31").from).toBe("2026-01-01");
});
