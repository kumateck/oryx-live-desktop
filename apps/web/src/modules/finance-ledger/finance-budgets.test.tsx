// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { createReportWorkbook } from "@/shared/reports/export-workbook";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { AccountsPage } from "./components/accounts-page";
import { BudgetComparisonPage } from "./components/budget-comparison-page";
import { BudgetDetailPage } from "./components/budget-detail-page";
import { BudgetRulesPage } from "./components/budget-rules-page";
import { BudgetsPage } from "./components/budgets-page";
import { CostCentresPage } from "./components/cost-centres-page";
import { EntryFormPage } from "./components/entry-form-page";
import { MovementsPage } from "./components/movements-page";
import { budgetBook, readBudgetRows } from "./lib/budget-file";
import { budgetExportSchema, budgetYears, comparisonParams, monthEntriesPath, monthNames, moveMonths, readComparison, sumOf } from "./lib/budgets";
import { companySchema, ledgerKeys as k } from "./lib/ledger";

// The check of a file runs in a worker, which these tests do not have.
vi.mock("@/shared/attachments/validation-client", () => ({ validateInWorker: (bytes: ArrayBuffer) => Promise.resolve(bytes) }));
HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-04-01", lastDate: "2027-03-31", version: 1, periods: [{ year: 2026, startDate: "2026-04-01" }], stockCostMethod: 0, stockCostMethodFixed: false };
const centres = [{ id: "k1", code: "QC", name: "Quality", departmentId: "d1", department: "Quality control", managerId: "u2", manager: "Ada Mensah", isClosed: false, version: 2 }, { id: "k2", code: "OLD", name: "Old stores", departmentId: null, department: null, managerId: null, manager: null, isClosed: true, version: 1 }];
const account = (id: string, number: string, name: string, type: number, more: object = {}) => ({ id, number, name, type, role: null, control: null, group: null, needsCostCentre: false, isClosed: false, version: 1, ...more });
const accounts = [account("a0", "1000", "Bank", 0), account("a1", "4000", "Sales", 3), account("a2", "6100", "Consumables", 4, { needsCostCentre: true }), account("a3", "2000", "Suppliers", 1, { control: 2 })];
const line = (id: string, of: string, name: string, type: number, year: number, more: object = {}) => ({ id, accountId: of, accountNumber: type === 3 ? "4000" : "6100", accountName: name, accountType: type, costCentreId: null, costCentreCode: null, costCentreName: null, months: Array.from({ length: 12 }, () => year / 12), total: year, before: null, ...more });
const budget = { id: "b1", year: 2026, number: 2, kind: 1, name: "Budget 2026", reason: "One site less", status: 0, isCurrent: false, actualMonths: 0, income: 24_000, costs: 1_200, createdById: "u2", createdBy: "Ada Mensah", createdAt: "2026-05-01T09:00:00Z", submittedBy: null, decidedBy: null, decidedAt: null, decisionReason: null, version: 3,
  startDate: "2026-04-01", currency: dollar, ownWork: false, basedOn: { id: "b0", number: 1, name: "First" }, removed: [line("l3", "a2", "Consumables", 4, 600)], moves: [], lines: [line("l1", "a1", "Sales", 3, 24_000, { before: 20_000 }), line("l2", "a2", "Consumables", 4, 1_200, { costCentreId: "k1", costCentreCode: "QC", costCentreName: "Quality", before: 2_400 })] };
const figures = { original: 100, budget: 120, actual: 150, committed: 10, difference: -30, yearBudget: 240, yearForecast: null };
const row = (kind: number, label: string, more: object = {}) => ({ ...figures, kind, label, accountId: null, number: null, notBudgeted: false, centres: [], ...more });
const comparison = { year: 2026, startDate: "2026-04-01", fromMonth: 1, toMonth: 12, currency: dollar, original: null, current: { id: "b0", number: 1, name: "First" }, forecast: null, costCentres: [], rows: [row(0, "Costs"), row(1, "Consumables", { accountId: "a2", number: "6100", centres: [{ ...figures, costCentreId: "k1", label: "QC Quality" }, { ...figures, costCentreId: null, label: "No cost centre" }] }), row(3, "Total costs"), row(2, "Income less costs")] };
const month = (index: number) => ({ from: `2026-${String(index + 4).padStart(2, "0")}-01`, to: `2026-${String(index + 4).padStart(2, "0")}-28`, original: 10, budget: 10, actual: index === 0 ? 150 : 0, committed: 0, difference: 10, forecast: null });
const months = { account: accounts[2], currency: dollar, months: Array.from({ length: 9 }, (_, index) => month(index)), total: month(0) };
const rule = { id: "r1", accountId: null, account: null, fromDate: "2026-06-01", action: 2, basis: 0, tolerancePercent: 5, reason: "Trusted now", status: 0, createdById: "u2", createdBy: "Ada Mensah", createdAt: "2026-05-01T09:00:00Z", ownMayApprove: false, decidedBy: null, decisionReason: null };
const heldRow = { sourceKey: "store:1", reference: "SR-1", description: "Gloves", stage: 0, account: null, costCentre: null, date: "2026-06-10", open: 0, outcome: 2, message: "Cannot check: no cost account is known.", reason: null };

interface Call { method: string; path: string; query: Record<string, string>; body: object | null }
interface Answers { refuse?: string; budget?: object; rule?: object; problems?: object[] }
function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", "");
    calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body: input.body ? await input.clone().json() : null });
    if (input.method !== "GET") return answers.refuse ? Response.json({ errors: [{ code: "FinanceLedger.X", description: answers.refuse }] }, { status: 409 }) : path.endsWith("/import") ? Response.json({ loaded: 0, problems: answers.problems ?? [] }) : Response.json("b1");
    if (path === "companies") return Response.json([company]);
    if (path === "currencies") return Response.json([dollar]);
    if (path === "accounts") return Response.json(accounts);
    if (path === "cost-centres") return Response.json(centres);
    if (path === "cost-centres/choices") return Response.json({ departments: [{ id: "d1", name: "Quality control" }], people: [{ id: "u2", name: "Ada Mensah" }] });
    if (path === "budgets") return page([budget]);
    if (path === "budgets/b1") return Response.json({ ...budget, ...answers.budget });
    if (path === "budget-comparison" || path === "budget-comparison/own") return Response.json(comparison);
    if (path.endsWith("/months")) return Response.json(months);
    if (path === "budget-rules") return Response.json([{ ...rule, ...answers.rule }]);
    if (path === "budget-commitments") return page([heldRow]);
    if (path === "accounts/a2/movements") return Response.json({ account: accounts[2], currency: dollar, opening: 0, debit: 150, credit: 0, closing: 150, data: [], pageIndex: 1, pageCount: 1, totalRecordCount: 0 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/cost-centres", element: <CostCentresPage /> }, { path: "/finance-ledger/budgets", element: <BudgetsPage /> }, { path: "/finance-ledger/budgets/:id", element: <BudgetDetailPage /> },
    { path: "/finance-ledger/budget-comparison", element: <BudgetComparisonPage /> }, { path: "/finance-ledger/budget-rules", element: <BudgetRulesPage /> }, { path: "/finance-ledger/accounts", element: <AccountsPage /> }, { path: "/finance-ledger/entries/new", element: <EntryFormPage /> },
    { path: "/finance-ledger/accounts/:id/movements", element: <MovementsPage /> }] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const pick = async (label: string | RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const all = Object.values(k); const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));
const books = companySchema.parse(company);

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const access = routeAccessRule(modules, path); return access !== null && canAccess(access, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const [path, key] of [["/finance-ledger/cost-centres", k.viewCostCentres], ["/finance-ledger/budgets", k.viewBudgets], ["/finance-ledger/budgets/b1", k.viewBudgets], ["/finance-ledger/budget-rules", k.viewBudgets]] as const) {
    expect(can(path, [k.viewCompanies, key])).toBe(true); expect(can(path, without(key))).toBe(false); expect(can(path, without(k.viewCompanies))).toBe(false);
  }
  for (const key of [k.viewBudgets, k.viewOwnBudget]) expect(can("/finance-ledger/budget-comparison", [k.viewCompanies, key])).toBe(true);
  expect(can("/finance-ledger/budget-comparison", without(k.viewBudgets, k.viewOwnBudget))).toBe(false);
});

it("reads the address of the comparison and names the months of the financial year", () => {
  expect(monthNames("2026-04-01").slice(0, 2)).toEqual(["Apr 2026", "May 2026"]); expect(monthNames("2026-04-01").at(-1)).toBe("Mar 2027");
  const read = (search: string, mayAll = true, mayOwn = true) => readComparison(new URLSearchParams(search), books, mayAll, mayOwn);
  expect(read("year=2027&from=4&to=2&centre=k1&split=1")).toEqual({ year: 2027, from: 4, to: 4, centre: "k1", own: false, split: true });
  expect(read("from=0&to=99")).toMatchObject({ from: 1, to: 12 }); expect(read("own=1").own).toBe(true); expect(read("own=1", true, false).own).toBe(false); expect(read("", false, true).own).toBe(true);
  expect(read(new URLSearchParams(comparisonParams(read("year=2027&own=1"), "c1")).toString())).toEqual(read("year=2027&own=1"));
  expect(budgetYears(books, new Date(2026, 11, 24))).toEqual([2026, 2027, 2028, 2029, 2030, 2031]);
  expect(new URL(monthEntriesPath("a2", { from: "2026-04-01", to: "2026-04-30" }, "c1", null), "http://x").searchParams.get("centre")).toBe("none");
  expect(sumOf([0.1, 0.2, null, Number.NaN])).toBe(0.3);
  const month = (value: string) => ({ value, label: value }); expect(moveMonths({ fromAccount: null, fromCentre: null, toAccount: null, toCentre: null, amount: 5, first: month("1"), last: month("2"), reason: "" })).toEqual([0, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
});

it("takes a budget out as a sheet that reads back the same lines", async () => {
  const file = budgetExportSchema.parse({ notice: "Preview, not official books", company: "Practice Pharma", exportedBy: "Ada Mensah", exportedAt: "2026-06-01T09:00:00Z", budget });
  const bytes = await createReportWorkbook(budgetBook(file, books), file.exportedBy); const rows = await readBudgetRows(bytes);
  expect(rows).toEqual([{ row: 2, account: "4000", costCentre: "", months: Array.from({ length: 12 }, () => "2000") }, { row: 3, account: "6100", costCentre: "QC", months: Array.from({ length: 12 }, () => "100") }]);
  const { default: Excel } = await import("exceljs"); const change = async (work: (sheet: InstanceType<typeof Excel.Workbook>) => void) => { const book = new Excel.Workbook(); await book.xlsx.load(bytes); work(book); return new Uint8Array(await book.xlsx.writeBuffer()).slice().buffer; };
  const lines = (book: InstanceType<typeof Excel.Workbook>) => { const sheet = book.getWorksheet("Budget lines"); if (!sheet) throw new Error("No sheet"); return sheet; };
  await expect(readBudgetRows(await change((book) => { lines(book).getCell("D2").value = { formula: "1+1", result: 2 }; }))).rejects.toThrow("Cell D2 holds a formula");
  await expect(readBudgetRows(await change((book) => { lines(book).getCell("A1").value = "Other"; }))).rejects.toThrow("headings"); await expect(readBudgetRows(await change((book) => { lines(book).name = "Other"; }))).rejects.toThrow("no sheet named");
});

it("adds and changes a cost centre, each with its own key", async () => {
  const { writes } = open("/cost-centres?company=c1", [k.viewCostCentres, k.createCostCentre, k.editCostCentre]);
  expect(await screen.findByText("Quality control")).toBeTruthy();
  await click("New cost centre"); await userEvent.type(await screen.findByLabelText(/^Code/), "plant 1"); await userEvent.type(screen.getByLabelText(/^Name/), "Plant"); await click("Save");
  expect(await screen.findByText("Use letters, digits, dots or dashes")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await userEvent.clear(screen.getByLabelText(/^Code/)); await userEvent.type(screen.getByLabelText(/^Code/), "PLANT"); await click("Save");
  await waitFor(() => expect(writes().at(-1)).toMatchObject({ method: "POST", path: "cost-centres", body: { code: "PLANT", name: "Plant", departmentId: null, managerId: null } }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction("Actions for QC", "Edit"); await userEvent.click(await screen.findByRole("switch", { name: /^Closed/ })); await click("Save");
  await waitFor(() => expect(writes().at(-1)).toMatchObject({ method: "PUT", path: "cost-centres/k1", body: { name: "Quality", departmentId: "d1", managerId: "u2", isClosed: true, version: 2 } }));
});

it("offers no step on cost centres without the keys", async () => {
  open("/cost-centres?company=c1", without(k.createCostCentre, k.editCostCentre));
  expect(await screen.findByText("Quality control")).toBeTruthy(); expect(screen.queryByRole("button", { name: "New cost centre" })).toBeNull(); expect(screen.queryByRole("button", { name: "Actions for QC" })).toBeNull();
});

it("starts a budget from last year and shows what the server refuses", async () => {
  const { last, writes } = open("/budgets?company=c1&year=2027", [k.viewBudgets, k.createBudget], { refuse: "Give the reason for the revision." });
  await waitFor(() => expect(last("budgets")?.query).toMatchObject({ year: "2027" }));
  await openMenu("New"); expect(screen.queryByRole("menuitem", { name: "Forecast" })).toBeNull(); expect(screen.queryByRole("menuitem", { name: "Move budget" })).toBeNull();
  await userEvent.click(await screen.findByRole("menuitem", { name: "Budget or revision" })); await pick(/^Lines to start with/, "What was posted last year"); await userEvent.type(await screen.findByLabelText(/^Change every amount by/), "5"); await click("Start draft");
  expect(await screen.findByText("Give the reason for the revision.")).toBeTruthy();
  expect(writes()[0]).toMatchObject({ path: "budgets", body: { year: 2027, name: "Budget 2027", start: 1, actualMonths: 12, changePercent: 5 } });
});

it("moves budget between two places for some months", async () => {
  const { writes, router } = open("/budgets?company=c1&year=2026", [k.viewBudgets, k.createMove, k.viewAccounts, k.viewCostCentres]);
  await openMenu("New"); await userEvent.click(await screen.findByRole("menuitem", { name: "Move budget" }));
  await pick(/^Take from$|^Take from\W*$/, "6100 Consumables"); await pick(/^Give to$|^Give to\W*$/, "6100 Consumables"); await userEvent.type(await screen.findByLabelText(/^Amount each month/), "50"); await pick(/^First month/, "Jun 2026"); await pick(/^Last month/, "May 2026"); await userEvent.type(screen.getByLabelText(/^Reason/), "Audit"); await click("Send for approval");
  expect(await screen.findByText("Choose two different places")).toBeTruthy(); expect(screen.getByText("The last month is not before the first")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await pick(/^Give to, cost centre/, "QC Quality"); await pick(/^Last month/, "Jul 2026"); await click("Send for approval");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "budget-transfers", body: { year: 2026, fromAccountId: "a2", fromCostCentreId: null, toAccountId: "a2", toCostCentreId: "k1", months: [0, 0, 50, 50, 0, 0, 0, 0, 0, 0, 0, 0], reason: "Audit" } }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/finance-ledger/budgets/b1"));
});

it("shows a revision beside the version it follows and changes its lines", async () => {
  const { writes } = open("/budgets/b1?company=c1", [k.viewBudgets, k.editBudget, k.submitBudget, k.viewAccounts, k.viewCostCentres]);
  const table = within(await screen.findByRole("table", { name: "Budget lines" }));
  expect(table.getByRole("row", { name: /^4000 Sales/ }).textContent).toContain("$ 24,000.00$ 20,000.00$ 4,000.00"); expect(table.getByRole("row", { name: /^6100 Consumables QC/ }).textContent).toContain("($ 1,200.00)"); expect(table.getByText("Removed")).toBeTruthy();
  await chooseAction("Actions for 6100 Consumables, QC Quality", "Change"); const april = await screen.findByLabelText(/^Apr 2026/); await userEvent.clear(april); await userEvent.type(april, "250.5"); expect(screen.getByRole("status").textContent).toContain("$ 1,350.50"); await click("Save line");
  await waitFor(() => expect(writes()[0]).toMatchObject({ method: "PUT", path: "budgets/b1/lines", body: { accountId: "a2", costCentreId: "k1", version: 3, months: [250.5, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100] } }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction("Actions for 4000 Sales, Whole company", "Remove"); await click("Remove"); await waitFor(() => expect(writes()[1]).toMatchObject({ method: "DELETE", path: "budgets/b1/lines/l1", query: { version: "3" } }));
  await click("Send for approval"); await click("Send"); await waitFor(() => expect(writes()[2]).toMatchObject({ path: "budgets/b1/submit", body: { version: 3 } }));
});

it("adds a line as a total for the year", async () => {
  const { writes } = open("/budgets/b1?company=c1", [k.viewBudgets, k.editBudget, k.viewAccounts]);
  await click("Add line"); await click("Save line"); expect(await screen.findByText("Choose an income or cost account")).toBeTruthy(); expect(screen.getByText("Enter the total of the year")).toBeTruthy();
  await userEvent.click(screen.getByRole("combobox", { name: /^Account/ })); expect(screen.queryByRole("option", { name: "1000 Bank" })).toBeNull(); await userEvent.click(await screen.findByRole("option", { name: "4000 Sales" }));
  await userEvent.type(screen.getByLabelText(/^Total of the year/), "1000"); await pick(/^How to enter it/, "As last year ran"); await click("Save line");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "budgets/b1/lines", body: { accountId: "a1", costCentreId: null, months: null, total: 1000, spread: 1, version: 3 } }));
});

it("offers only the steps of the kind and state, each with its own key", async () => {
  const waits = { status: 1 }; const steps = () => screen.queryAllByRole("button").map((item) => item.textContent).filter((text) => ["Approve", "Reject", "Add line", "Discard", "Load sheet", "Send for approval", "Download sheet"].includes(text ?? ""));
  const shown = async (keys: string[], answer: object) => { open("/budgets/b1?company=c1", [k.viewBudgets, ...keys], { budget: answer }); await screen.findByRole("region", { name: "Lines" }); const found = steps(); cleanup(); forgetSession(); return found; };
  const budgetKeys = [k.editBudget, k.submitBudget, k.approveBudget, k.rejectBudget, k.importBudget, k.exportBudget]; const forecastKeys = [k.editForecast, k.submitForecast, k.approveForecast, k.rejectForecast]; const moveKeys = [k.approveMove, k.rejectMove];
  expect(await shown(budgetKeys, {})).toEqual(["Download sheet", "Load sheet", "Discard", "Add line", "Send for approval"]); expect(await shown([...forecastKeys, ...moveKeys], {})).toEqual([]);
  expect(await shown(budgetKeys, waits)).toEqual(["Download sheet", "Reject", "Approve"]); expect(await shown(budgetKeys, { ...waits, ownWork: true })).toEqual(["Download sheet", "Reject"]); expect(await shown([...forecastKeys, ...moveKeys], waits)).toEqual([]);
  expect(await shown(forecastKeys, { kind: 3 })).toEqual(["Discard", "Add line", "Send for approval"]); expect(await shown(forecastKeys, { ...waits, kind: 3 })).toEqual(["Reject", "Approve"]); expect(await shown([...budgetKeys, ...moveKeys], { ...waits, kind: 3 })).toEqual(["Download sheet"]);
  expect(await shown(moveKeys, { ...waits, kind: 2 })).toEqual(["Reject", "Approve"]); expect(await shown([...budgetKeys, ...forecastKeys], { ...waits, kind: 2 })).toEqual(["Download sheet"]);
  expect(await shown(all, { status: 2 })).toEqual(["Download sheet"]);
});

it("approves and rejects at the address of the kind", async () => {
  for (const [kind, root, key] of [[1, "budgets", k.approveBudget], [2, "budget-transfers", k.approveMove], [3, "budget-forecasts", k.approveForecast]] as const) {
    const { writes } = open("/budgets/b1?company=c1", [k.viewBudgets, key], { budget: { kind, status: 1 } });
    await click("Approve"); await screen.findByText(/^Approve: Budget 2026/); await click("Approve"); await waitFor(() => expect(writes()[0]?.path).toBe(`${root}/b1/approve`)); cleanup(); forgetSession();
  }
});

it("sends the rows of a sheet as words and lists every bad one", async () => {
  const { writes } = open("/budgets/b1?company=c1", [k.viewBudgets, k.importBudget], { problems: [{ row: 3, reason: "There is no account 9999." }] });
  await click("Load sheet"); await click("Load"); expect(await screen.findByText("Choose the filled sheet")).toBeTruthy(); expect(writes()).toHaveLength(0);
  const file = budgetExportSchema.parse({ notice: "Preview", company: "Practice Pharma", exportedBy: "Ada Mensah", exportedAt: "2026-06-01T09:00:00Z", budget }); const bytes = await createReportWorkbook(budgetBook(file, books), null);
  await userEvent.upload(screen.getByLabelText(/^Filled sheet/, { selector: "input" }), new File([bytes], "Budget.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); await click("Load");
  expect(await screen.findByText("There is no account 9999.")).toBeTruthy(); expect(screen.getByText(/^Nothing was loaded/)).toBeTruthy();
  expect(writes()).toHaveLength(1); expect(writes()[0]).toMatchObject({ path: "budgets/b1/import", body: { version: 3, rows: [{ row: 2, account: "4000", costCentre: "" }, { row: 3, account: "6100", costCentre: "QC" }] } });
});

it("compares, splits by cost centre and opens the entries of a month", async () => {
  const { last, router } = open("/budget-comparison?company=c1&year=2026", [k.viewBudgets, k.viewEntries, k.viewCostCentres]);
  const table = within(await screen.findByRole("table", { name: "Budget and posted" }));
  expect(table.getByRole("row", { name: /^6100 Consumables/ }).textContent).toBe("6100 Consumables120.00First 100.00150.0010.00(30.00)240.00–"); expect(table.queryByText("QC Quality")).toBeNull(); expect(screen.queryByRole("button", { name: "Only mine" })).toBeNull();
  expect(last("budget-comparison")?.query).toEqual({ year: "2026", fromMonth: "1", toMonth: "12" });
  await click("By cost centre"); await click("No cost centre"); const dialog = within(await screen.findByRole("dialog"));
  const posted = await dialog.findByRole("link", { name: "150.00" }); expect(last("budget-comparison/months")?.query).toEqual({ year: "2026", accountId: "a2", withoutCostCentre: "true" });
  await userEvent.click(posted); await waitFor(() => expect(last("accounts/a2/movements")?.query).toMatchObject({ from: "2026-04-01", to: "2026-04-28", withoutCostCentre: "true", withoutYearTransfer: "true" }));
  expect((await screen.findByRole("link", { name: "Back to budget and actual" })).getAttribute("href")).toBe("/finance-ledger/budget-comparison?company=c1"); expect(router.state.location.pathname).toBe("/finance-ledger/accounts/a2/movements");
});

it("gives a manager only the address of their own cost centres", async () => {
  const { calls, last } = open("/budget-comparison?company=c1&year=2026", [k.viewOwnBudget]);
  await click("6100 Consumables"); await waitFor(() => expect(last("budget-comparison/own/months")).toBeTruthy()); expect(screen.queryByRole("link", { name: "150.00" })).toBeNull();
  expect(calls.some((call) => call.path === "budget-comparison" || call.path === "budget-comparison/months" || call.path === "cost-centres")).toBe(false);
});

it("asks for a rule and lets another person decide it", async () => {
  const { writes } = open("/budget-rules?company=c1", [k.viewBudgets, k.editBudgetRules, k.approveBudgetRules, k.viewAccounts]);
  await click("New rule"); await pick(/^When a request is over budget/, "Stop until another person allows it"); await userEvent.type(await screen.findByLabelText(/^Why/), "Trusted"); await click("Send for approval");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "budget-rules", body: { accountId: null, action: 2, basis: 0, tolerancePercent: 0, reason: "Trusted" } })); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction(/^Actions for Every cost account/, "Approve"); await click("Approve"); await waitFor(() => expect(writes()[1]?.path).toBe("budget-rules/r1/approve"));
});

it("does not offer approval of one's own rule unless the company allows it, and lists what could not be checked", async () => {
  open("/budget-rules?company=c1", [k.viewBudgets, k.approveBudgetRules, k.rejectBudgetRules], { rule: { createdById: testUserId } });
  await openMenu(/^Actions for Every cost account/); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); expect(screen.getByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.getByText("Another person must approve it")).toBeTruthy(); cleanup(); forgetSession();
  const { last } = open("/budget-rules?company=c1&view=held", [k.viewBudgets]);
  expect(await screen.findByText("Cannot check: no cost account is known.")).toBeTruthy(); expect(screen.queryByRole("button", { name: "New rule" })).toBeNull(); await click("Only what could not be checked"); await waitFor(() => expect(last("budget-commitments")?.query).toMatchObject({ outcome: "2" }));
});

it("asks for the cost centre of an entry line only where it can have one, and where the account needs it", async () => {
  const { writes } = open("/entries/new?company=c1", [k.viewAccounts, k.createEntry, k.viewCostCentres]);
  await pick("Account for line 1", "6100 Consumables"); await pick("Account for line 2", "1000 Bank"); await userEvent.type(screen.getByLabelText(/^What it is for/), "Gloves");
  await userEvent.type(screen.getByLabelText("Amount for line 1"), "5"); await userEvent.type(screen.getByLabelText("Amount for line 2"), "5"); await click("Send for approval");
  expect(await screen.findByText("This account needs a cost centre")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await userEvent.click(screen.getByRole("combobox", { name: "Cost centre for line 1" })); expect(screen.queryByRole("option", { name: "OLD Old stores" })).toBeNull(); await userEvent.click(await screen.findByRole("option", { name: "QC Quality" })); await click("Send for approval");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "entries", body: { lines: [{ accountId: "a2", costCentreId: "k1" }, { accountId: "a0", costCentreId: null }] } }));
});

it("sets on an account that an entry must name a cost centre", async () => {
  const { writes } = open("/accounts?company=c1", [k.viewAccounts, k.editAccount]);
  await chooseAction(/6100/, /^Edit/); const needs = await screen.findByRole("switch", { name: /^Needs a cost centre/ }); expect(needs.getAttribute("aria-checked")).toBe("true"); await userEvent.click(needs); await click("Save account");
  await waitFor(() => expect(writes()[0]).toMatchObject({ method: "PUT", path: "accounts/a2", body: { name: "Consumables", needsCostCentre: false } }));
});
