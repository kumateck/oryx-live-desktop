// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { GroupAccountsPage } from "./components/group-accounts-page";
import { GroupBalancesPage } from "./components/group-balances-page";
import { GroupEntriesPage } from "./components/group-entries-page";
import { GroupEntryFormPage } from "./components/group-entry-form-page";
import { GroupRatesPage } from "./components/group-rates-page";
import { GroupReportPage } from "./components/group-report-page";
import { GroupStatementsPage } from "./components/group-statements-page";
import { GroupsPage } from "./components/groups-page";
import * as s from "./finance-groups.samples";
import { detailPath, groupBook, groupExportSchema, groupReportSchema, readDays } from "./lib/group-statements";
import { entryTarget, groupEntryDifference, groupRateText, ownershipFormSchema, shareText } from "./lib/groups";
import { ledgerKeys as k } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

function open(address: string, permissions: string[], answers: Record<string, object> = {}, refuses?: string) {
  const backend = stubBackend({ permissions: [k.viewGroups, ...permissions] }); const session = backend.fetcher.getMockImplementation(); rememberSession();
  const calls: { method: string; path: string; query: Record<string, string>; body: object | null }[] = [];
  const known: Record<string, object> = { companies: [s.maker, s.distributor], currencies: [s.dollar, s.cedi], groups: [s.group], people: [{ userId: "u2", name: "Ama Owusu", isMember: true }], rates: s.paged([s.rate, s.averageRate]), inflation: [s.inflation], accounts: s.accounts, "companies/c2/account-matches": s.matches, balances: s.balances,
    entries: s.paged([s.groupEntry]), statements: s.report, reports: [s.version, s.publishedVersion], "reports/r1": s.report, "reports/r0": s.report, ...answers };
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/"; if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("groups/g1/", ""); const text = input.method === "GET" ? "" : await input.clone().text(); const body: object | null = text ? JSON.parse(text) : null;
    calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body });
    if (input.method !== "GET") return refuses ? Response.json({ errors: [{ code: "FinanceLedger.X", description: refuses }] }, { status: 409 }) : Response.json("new");
    const answer = known[path]; return answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const at = (path: string, element: React.ReactNode) => ({ path: `/finance-ledger/${path}`, element });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [at("groups", <GroupsPage />), at("group-rates", <GroupRatesPage />), at("group-accounts", <GroupAccountsPage />), at("group-balances", <GroupBalancesPage />), at("group-entries", <GroupEntriesPage />),
    at("group-entries/new", <GroupEntryFormPage />), at("group-statements", <GroupStatementsPage />), at("group-statements/:id", <GroupReportPage />)] }], { initialEntries: [`/finance-ledger/${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { router, calls, sent: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const pick = async (label: string | RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const table = async (name: string) => within(await screen.findByRole("table", { name }));
const all = Object.values(k); const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, `/finance-ledger/${path}`); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const [path, ...keys] of [["groups"], ["group-rates", k.viewGroupRates], ["group-accounts", k.viewGroupAccounts], ["group-balances", k.viewGroupBalances], ["group-entries", k.viewGroupEntries], ["group-entries/new", k.createGroupEntry, k.viewGroupEntries, k.viewGroupAccounts], ["group-statements", k.viewGroupStatements], ["group-statements/r1", k.viewGroupStatements]] as const) {
    expect(can(path, [k.viewGroups, ...keys])).toBe(true); for (const key of [k.viewGroups, ...keys]) expect(can(path, without(key))).toBe(false);
  }
  for (const [path, ...keys] of [["group-dealings", k.viewDealings], ["group-dealings/d1", k.viewDealings], ["group-goods", k.viewGroupGoods], ["group-dealings/new", k.viewDealings, k.createDealing]] as const) { expect(can(path, [k.viewCompanies, ...keys])).toBe(true); for (const key of [k.viewCompanies, ...keys]) expect(can(path, without(key))).toBe(false); }
});

it("shows what each company brings, what is taken out, and the group figure", async () => {
  const { calls } = open("group-statements?group=g1&from=2026-01-01&to=2026-01-31", all); const statement = await table("Combined profit and loss");
  const cells = (label: string | RegExp) => within(statement.getByText(label).closest("tr") ?? document.body).getAllByRole("cell").map((cell) => cell.textContent);
  expect(cells("4050 Sales and income from group companies")).toEqual(["4050 Sales and income from group companies", "8,000.00", "–", "(8,000.00)", "–"]); expect(cells("Profit for the period")).toEqual(["Profit for the period", "2,000.00", "1,400.00", "(600.00)", "2,800.00"]);
  expect(calls.find((call) => call.path === "statements")?.query).toEqual({ from: "2026-01-01", to: "2026-01-31" });
  await click("5000 Cost of sales"); const dialog = within(await screen.findByRole("dialog")); expect(dialog.getAllByRole("link", { name: "5000 Cost of sales" }).map((item) => item.getAttribute("href"))[1]).toBe("/finance-ledger/accounts/5000-2/movements?company=c2&view=profit-and-loss&from=2026-01-01&to=2026-01-31");
  expect(dialog.getByText("$ 7,400.00")).toBeTruthy(); await userEvent.keyboard("{Escape}");
  await click("Adjustments"); const adjustments = await table("Adjustments"); expect(adjustments.getByText(/Profit on goods still in the group/).textContent).toContain("Practice Pharma and Practice Distribution"); expect(adjustments.getAllByText("600.00")).toHaveLength(2);
});

it("never names a company the person cannot open, nor offers its accounts", async () => {
  open("group-statements?group=g1&from=2026-01-01&to=2026-01-31", all, { statements: s.partReport }); const statement = await table("Combined profit and loss");
  expect(statement.getByText("A company you cannot open")).toBeTruthy(); expect(document.body.textContent).not.toContain("Practice Distribution"); expect(statement.queryByRole("button", { name: "4000 Sales" })).toBeNull(); expect(statement.getByText("4000 Sales")).toBeTruthy();
  await click("5000 Cost of sales"); const dialog = within(await screen.findByRole("dialog")); expect(dialog.getAllByRole("link")).toHaveLength(1); expect(within(dialog.getByText("Companies you cannot open").closest("tr") ?? document.body).getByText("($ 5,600.00)")).toBeTruthy(); cleanup();
  // The lines of an account are entries, so without that key nothing leads there.
  open("group-statements?group=g1&from=2026-01-01&to=2026-01-31", without(k.viewEntries)); await click("5000 Cost of sales"); expect(within(await screen.findByRole("dialog")).queryByRole("link")).toBeNull();
});

it("lists what stands in the way and offers no version until it is solved", async () => {
  open("group-statements?group=g1&from=2026-01-01&to=2026-01-31", all, { statements: { ...s.report, profitAndLoss: [], balanceSheet: [], adjustments: [], canPublish: false, problems: s.problems } });
  const items = within(await screen.findByRole("list", { name: "What needs attention" })).getAllByRole("listitem"); expect(items).toHaveLength(3); expect(items[0]?.textContent).toContain("Practice Distribution: Choose a group account for: 6999 New cost. No figures until this is solved.");
  expect(within(items[0] ?? document.body).getByRole("link", { name: "Match accounts" }).getAttribute("href")).toBe("/finance-ledger/group-accounts?group=g1&view=matches"); expect(items[1]?.textContent).toContain("Practice Pharma and Practice Distribution"); expect(screen.queryByRole("button", { name: "Save a version" })).toBeNull(); expect(screen.getByText(/no figures until/)).toBeTruthy();
});

it("saves a version of the figures shown", async () => {
  const { sent, router } = open("group-statements?group=g1&from=2026-01-01&to=2026-01-31", all); await click("Save a version"); await click("Save version");
  await waitFor(() => expect(sent()).toEqual([{ method: "POST", path: "reports", query: expect.anything(), body: { from: "2026-01-01", to: "2026-01-31" } }])); await waitFor(() => expect(router.state.location.pathname).toBe("/finance-ledger/group-statements/new"));
});

it("offers no version and no export without their keys", async () => {
  open("group-statements?group=g1&from=2026-01-01&to=2026-01-31", without(k.prepareGroupReport, k.exportGroupStatements)); await table("Combined profit and loss"); expect(screen.queryByRole("button", { name: "Save a version" })).toBeNull(); expect(screen.queryByRole("button", { name: "Export Excel" })).toBeNull();
});

it("publishes a saved version of another person, once", async () => {
  const other = open("group-statements/r1?group=g1", all); await click("Publish"); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Publish" })); await waitFor(() => expect(other.sent().map((call) => call.path)).toEqual(["reports/r1/publish"])); cleanup();
  open("group-statements/r1?group=g1", without(k.publishGroupReport, k.rejectGroupReport)); await table("Combined profit and loss"); expect(screen.queryByRole("button", { name: "Publish" })).toBeNull(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull(); cleanup();
  open("group-statements/r0?group=g1", all); await table("Combined profit and loss"); expect(screen.queryByRole("button", { name: "Publish" })).toBeNull(); expect(screen.getByText(/published by Kofi Boateng/)).toBeTruthy();
});

it("shows companies with their shares, and hides what the person may not open", async () => {
  open("groups?group=g1", all); const companies = await table("Companies of the group"); expect(companies.getByText("80%")).toBeTruthy(); expect(companies.getByText("A company you cannot open")).toBeTruthy();
  const shares = await table("Shares"); expect(shares.getByText("Sale agreement 3")).toBeTruthy(); await click(/Actions for Practice Distribution, 60%/); await userEvent.click(await screen.findByRole("menuitem", { name: "Approve" })); expect(within(await screen.findByRole("dialog")).getByText(/earlier reports stay the same/)).toBeTruthy();
});

it("offers nothing on the companies page without its keys", async () => {
  open("groups?group=g1", without(k.createGroup, k.createOwnership, k.addGroupCompany, k.assignGroupPeople, k.editGroup, k.deletePracticeGroup, k.approveOwnership, k.rejectOwnership)); await table("Companies of the group");
  for (const name of ["New group", "New share", "Manage group", /Actions for/]) expect(screen.queryByRole("button", { name })).toBeNull();
});

it("sends a share, and refuses one without control before it is sent", async () => {
  const { sent } = open("groups?group=g1", all); await click("New share"); const dialog = within(await screen.findByRole("dialog")); await pick("Company", "Practice Distribution");
  await userEvent.type(dialog.getByRole("spinbutton", { name: /Share/ }), "40"); await userEvent.type(dialog.getByRole("spinbutton", { name: /Paid or received/ }), "500"); await userEvent.type(dialog.getByRole("textbox", { name: /Reason/ }), "Agreement"); await userEvent.click(dialog.getByRole("button", { name: "Send for approval" }));
  expect(await dialog.findByText(/more than 50/i, { selector: "[role=alert], [data-slot=form-message], p" })).toBeTruthy(); expect(sent()).toEqual([]);
  expect(ownershipFormSchema.safeParse({ company: { value: "c2", label: "X" }, date: new Date(), share: 0, price: 5, postInBooks: true, reason: "Sold" }).success).toBe(true);
});

it("approves a group rate of another person", async () => {
  const { sent } = open("group-rates?group=g1", all); await table("Group rates"); expect(await screen.findByText("1 US Dollar ($) = 13 Ghanaian Cedi (GH₵)")).toBeTruthy(); await click(/Actions for .*= 13/); await userEvent.click(await screen.findByRole("menuitem", { name: "Approve" })); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(sent().map((call) => call.path)).toEqual(["rates/t1/approve"]));
});

it("offers no rate and no answer without their keys", async () => {
  open("group-rates?group=g1", without(k.createGroupRate, k.approveGroupRate, k.rejectGroupRate, k.decideInflation)); await table("Group rates"); expect(screen.queryByRole("button", { name: "New rate" })).toBeNull(); expect(screen.queryByRole("button", { name: /Actions for/ })).toBeNull(); await click("Very high inflation"); await table("Very high inflation"); expect(screen.queryByRole("button", { name: "Answer for a year" })).toBeNull();
});

it("matches accounts by number and saves only what changed", async () => {
  const match = open("group-accounts?group=g1&view=matches", all); expect(await screen.findByText("2 accounts have no group account yet")).toBeTruthy(); await click("Match 1 by number"); await click("Save 1 change"); await waitFor(() => expect(match.sent()).toEqual([{ method: "PUT", path: "companies/c2/account-matches", query: expect.anything(), body: { matches: [{ accountId: "x2", groupAccountId: "a6200" }] } }]));
});

it("shows accounts and matches without a way to change them when the keys are missing", async () => {
  open("group-accounts?group=g1&view=matches", without(k.matchGroupAccounts, k.createGroupAccount)); await table("Accounts of the company"); expect(await screen.findAllByText("Not matched")).toHaveLength(2); expect(screen.queryByRole("button", { name: /Save/ })).toBeNull(); expect(screen.queryByRole("button", { name: "New group account" })).toBeNull(); cleanup();
  open("group-accounts?group=g1", without(k.editGroupAccount)); await table("Group accounts"); expect(screen.queryByRole("button", { name: /Actions for/ })).toBeNull();
});

it("shows that both sides agree, or by how much they do not", async () => {
  open("group-balances?group=g1", all); const shown = await table("Balances between companies"); expect(await shown.findByText("Agree")).toBeTruthy(); expect(shown.getByText(/Differ by GH₵ 200.00/)).toBeTruthy(); expect(shown.getByText("1 dealing")).toBeTruthy();
});

it("prepares a balanced group entry and keeps its decisions for others", async () => {
  const { sent } = open("group-entries/new?group=g1", all); await userEvent.type(await screen.findByRole("textbox", { name: /What it is for/ }), "Fair value"); const lines = screen.getAllByRole("group", { name: /^Line \d/ });
  for (const [index, account, amount] of [[0, "6200 Administration", "100"], [1, "Goodwill", "90"]] as const) { const line = within(lines[index] ?? document.body); await userEvent.click(line.getByRole("combobox", { name: /Account/ })); await userEvent.click(await screen.findByRole("option", { name: account })); await userEvent.type(line.getByRole("spinbutton"), amount); }
  expect(screen.getByText(/Debits are higher by \$ 10.00/)).toBeTruthy(); await click("Send for approval"); expect(await screen.findByText("Debits must equal credits")).toBeTruthy(); expect(sent()).toEqual([]);
  const last = within(lines[1] ?? document.body).getByRole("spinbutton"); await userEvent.clear(last); await userEvent.type(last, "100"); await click("Send for approval");
  await waitFor(() => expect(sent()[0]?.body).toMatchObject({ reason: "Fair value", companyId: null, lines: [{ groupAccountId: "a6200", debit: 100, credit: 0 }, { line: 0, debit: 0, credit: 100 }] }));
});

it("offers no decision on a group entry without its keys", async () => {
  open("group-entries?group=g1", without(k.approveGroupEntry, k.rejectGroupEntry, k.createGroupEntry)); await table("Group entries"); expect(screen.queryByRole("link", { name: "New group entry" })).toBeNull(); await click(/Actions for/); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); expect(await screen.findByRole("menuitem", { name: "Show the lines" })).toBeTruthy();
});

it("tells a person without a group what to do, and refuses a link to another one", async () => {
  open("group-statements", [k.viewGroupStatements], { groups: [] }); expect(await screen.findByText(/belong to no group yet/)).toBeTruthy(); cleanup();
  const { calls } = open("group-statements?group=other", all); expect(await screen.findByText(/This group was not found/)).toBeTruthy(); expect(calls.some((call) => call.path === "statements")).toBe(false);
});

it("reads days, amounts and accounts the same way everywhere", () => {
  expect(readDays(new URLSearchParams(), new Date(2026, 2, 15))).toEqual({ from: "2026-01-01", to: "2026-02-28" }); expect(readDays(new URLSearchParams("from=2026-05-01&to=2026-03-31"))).toEqual({ from: "2026-03-01", to: "2026-03-31" }); expect(readDays(new URLSearchParams("from=x&to=2026-02-30"), new Date(2026, 0, 5))).toEqual({ from: "2025-01-01", to: "2025-12-31" });
  expect([shareText(null), shareText(0), shareText(66.6667)]).toEqual(["No share yet", "Sold", "66.6667%"]); expect(entryTarget("line:0")).toEqual({ line: 0 }); expect(entryTarget("a1")).toEqual({ groupAccountId: "a1" }); expect(groupRateText(s.averageRate)).toContain("12.5");
  expect(groupEntryDifference([{ side: { value: "0" }, amount: 0.1 }, { side: { value: "0" }, amount: 0.2 }, { side: { value: "1" }, amount: 0.3 }])).toBe(0);
  expect(detailPath({ companyId: "c1", accountId: "x", number: "1", name: "B", ledger: 1, amount: 1, from: null, to: "2026-03-31" })).toBe("/finance-ledger/accounts/x/movements?company=c1&view=balance-sheet&from=2026-01-01&to=2026-03-31");
});

it("writes every figure and adjustment to the workbook, and nothing of a hidden company", () => {
  const file = groupExportSchema.parse({ notice: "Preview, not official books", exportedAt: "2026-02-03T09:00:00Z", exportedBy: "Ada Mensah", version: 2, report: s.report }); const book = groupBook(file);
  expect(book.sheets.map((sheet) => sheet.name)).toEqual(["Profit and loss", "Balance sheet", "Adjustments"]); expect(book.sheets[0]?.columns).toEqual(["Number", "Account", "Practice Pharma", "Practice Distribution", "Adjustments", "Group"]);
  expect(book.sheets[0]?.rows.find((row) => row.cells[1] === "Profit for the period")?.cells).toEqual([null, "Profit for the period", 2000, 1400, -600, 2800]); expect(book.sheets[2]?.rows.filter((row) => row.cells[2] === 600 || row.cells[3] === 600)).toHaveLength(2); expect(JSON.stringify(book.sheets[1]?.rows[0])).toContain("not official");
  expect(JSON.stringify(groupBook({ ...file, report: groupReportSchema.parse(s.partReport) }))).not.toContain("Practice Distribution");
});
