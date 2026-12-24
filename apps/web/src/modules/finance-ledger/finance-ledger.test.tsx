// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { chooseAction } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { AccountsPage } from "./components/accounts-page";
import { CompaniesPage } from "./components/companies-page";
import { EntriesPage } from "./components/entries-page";
import { EntryDetailPage } from "./components/entry-detail-page";
import { EntryFormPage } from "./components/entry-form-page";
import { SetupPage } from "./components/setup-page";
import { RatesPage } from "./components/rates-page";
import { TrialBalancePage } from "./components/trial-balance-page";
import { dayInBooks, entryTotals, ledgerDate, ledgerKeys as k, type LedgerCompany } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const other = "20000000-0000-4000-8000-000000000009";
const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
const company: LedgerCompany = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31",
  address: null, taxNumber: null, invoiceCurrency: null, taxCurrency: null, countryPack: "ghana", countryPackVersion: 1, industryPack: null, industryPackVersion: null, version: 4 };
const pack = (key: string, kind: number, name: string) => ({ key, version: 2, kind, name, description: `For ${name}.`, notes: ["Ask your accountant."], sources: ["Invented Act"], reviewedBy: null, accounts: [{ number: "1000", name: "Bank" }] });
const packs = [pack("ghana", 0, "Ghana"), pack("pharmaceutical", 1, "Pharmaceutical manufacturer"), pack("trading", 1, "Trading company")];
const readiness = { ready: false, checks: [2, 0, 1, 0, 2, 0, 2, 0, 2, 1].map((state, code) => ({ code, state, detail: `Detail ${code}` })) };
const accounts = [{ id: "bank", number: "1000", name: "Main bank", type: 0, role: 0, isClosed: false, version: 3 }, { id: "equity", number: "3000", name: "Owner equity", type: 2, role: null, isClosed: false, version: 0 },
  { id: "old", number: "1999", name: "Old bank", type: 0, role: null, isClosed: true, version: 1 }];
const rate = { id: "r1", baseCurrency: dollar, quoteCurrency: cedi, rate: 12.5, date: "2026-02-15", source: "Central bank", status: 0, createdById: other, createdBy: "Rate Clerk", decidedBy: null, decisionReason: null };
const entry = { id: "e1", number: null, date: "2026-01-15", reason: "Owner money", status: 0, total: 20000, createdById: other, createdBy: "Ledger Clerk", createdAt: "2026-01-15T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null, reverses: null, reversedBy: null,
  lines: [{ id: "l1", accountNumber: "1000", accountName: "Main bank", debit: 20000, credit: 0, currency: cedi, currencyAmount: 250000, rate: 12.5, rateDate: "2026-01-14", note: null },
    { id: "l2", accountNumber: "3000", accountName: "Owner equity", debit: 0, credit: 20000, currency: dollar, currencyAmount: 20000, rate: null, rateDate: null, note: "First payment" }] };
const posted = { ...entry, status: 1, number: 7, decidedBy: "Head Accountant", decidedAt: "2026-01-16T09:00:00Z" };
interface Call { method: string; path: string; body: object | null }
interface Answers { entry?: object; rate?: object; companies?: object[]; off?: boolean; refuseCreate?: number }

function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = []; let refusals = answers.refuseCreate ?? 0;
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    if (!url.pathname.startsWith("/api/v1/finance-ledger/")) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.replace("/api/v1/finance-ledger/", "").replace("companies/c1/", "");
    calls.push({ method: input.method, path, body: input.body ? await input.clone().json() : null });
    if (answers.off) return Response.json({ errors: [{ code: "FinanceLedger.Off", description: "The finance ledger is not switched on for this system." }] }, { status: 404 });
    if (input.method !== "GET") return path === "entries" && refusals-- > 0 ? new Response(null, { status: 500 }) : Response.json("e1");
    if (path === "companies") return Response.json(answers.companies ?? [company]);
    if (path === "currencies") return Response.json([dollar, cedi]);
    if (path === "accounts") return Response.json(accounts);
    if (path === "rates") return page([answers.rate ?? rate]);
    if (path === "entries") return page([answers.entry ?? entry]);
    if (path === "entries/e1") return Response.json(answers.entry ?? entry);
    if (path === "packs") return Response.json(packs);
    if (path === "readiness") return Response.json(readiness);
    if (path.startsWith("packs/")) return Response.json({ added: [{ number: "1220", name: "Work in progress" }], skipped: [{ number: "1000", name: "Bank", reason: "1000 Main bank already has this use." }] });
    if (path === "members") return Response.json([{ userId: testUserId, name: "Ada Mensah", isMember: true }, { userId: other, name: "Kofi Example", isMember: false }]);
    if (path === "trial-balance") return Response.json({ currency: dollar, totalDebit: 20000, totalCredit: 20000, lines: [
      { accountId: "bank", number: "1000", name: "Main bank", type: 0, debit: 20000, credit: 0 }, { accountId: "equity", number: "3000", name: "Owner equity", type: 2, debit: 0, credit: 20000 }] });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [
    { path: "/finance-ledger", element: <CompaniesPage /> }, { path: "/finance-ledger/setup", element: <SetupPage /> }, { path: "/finance-ledger/accounts", element: <AccountsPage /> }, { path: "/finance-ledger/rates", element: <RatesPage /> }, { path: "/finance-ledger/entries", element: <EntriesPage /> },
    { path: "/finance-ledger/entries/new", element: <EntryFormPage /> }, { path: "/finance-ledger/entries/:id", element: <EntryDetailPage /> }, { path: "/finance-ledger/trial-balance", element: <TrialBalancePage /> }] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const writes = (calls: Call[]) => calls.filter((call) => call.method !== "GET");
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };

it("opens each page only with its own key", () => {
  const keys = { "": [], "/setup": [], "/accounts": [k.viewAccounts], "/rates": [k.viewRates], "/entries": [k.viewEntries], "/entries/e1": [k.viewEntries], "/entries/new": [k.viewAccounts, k.createEntry], "/trial-balance": [k.viewStatements] };
  const everything = [...Object.values(k)];
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, `/finance-ledger${path}`); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const [path, own] of Object.entries(keys)) {
    const needed = [k.viewCompanies, ...own];
    expect(can(path, needed), path).toBe(true);
    for (const key of needed) expect(can(path, everything.filter((item) => item !== key)), `${path} without ${key}`).toBe(false);
  }
});

it("sends a balanced entry once however often it is sent", async () => {
  const user = userEvent.setup();
  const calls = open("/entries/new?company=c1", [k.viewAccounts, k.createEntry, k.viewEntries], { refuseCreate: 1 });
  await user.type(await screen.findByRole("textbox", { name: /What it is for/ }), "Owner money");
  for (const [line, name] of [[1, "1000 Main bank"], [2, "3000 Owner equity"]] as const) {
    await user.click(screen.getByRole("combobox", { name: `Account for line ${line}` }));
    expect(screen.queryByRole("option", { name: "1999 Old bank" })).toBeNull();
    await user.click(await screen.findByRole("option", { name }));
  }
  await user.type(screen.getByRole("spinbutton", { name: "Amount for line 1" }), "20000");
  expect(screen.getByText(/Difference/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Send for approval" }));
  expect(await screen.findByText("Enter an amount above zero")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await user.type(screen.getByRole("spinbutton", { name: "Amount for line 2" }), "20000");
  expect(screen.getByText(/Balanced/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Send for approval" }));
  expect(await screen.findByText(/could not complete the request/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Send for approval" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(2));
  expect(writes(calls)[0]?.body).toMatchObject({ reason: "Owner money", lines: [{ accountId: "bank", side: 0, currencyId: "usd", amount: 20000 }, { accountId: "equity", side: 1, currencyId: "usd", amount: 20000 }] });
  expect(writes(calls)[1]?.body).toEqual(writes(calls)[0]?.body);
  expect(await screen.findByText("Awaiting approval")).toBeTruthy();
});

it("offers each decision on an entry only with its key, and sends nothing without it", async () => {
  const steps = [["Approve", k.approveEntry, entry], ["Reject", k.rejectEntry, entry], ["Reverse", k.reverseEntry, posted]] as const;
  for (const [name, key, shown] of steps) {
    const calls = open("/entries/e1?company=c1", [...Object.values(k)].filter((item) => item !== key), { entry: shown });
    await screen.findByText("Owner money");
    expect(screen.queryByRole("button", { name })).toBeNull(); expect(writes(calls)).toEqual([]);
    cleanup(); open("/entries/e1?company=c1", [k.viewEntries, key], { entry: shown });
    expect(await screen.findByRole("button", { name })).toBeTruthy(); cleanup();
  }
});

it("posts, rejects with a reason and prepares a reversal", async () => {
  const user = userEvent.setup();
  let calls = open("/entries/e1?company=c1", [k.viewEntries, k.approveEntry]);
  await click("Approve"); await click("Approve and post");
  await waitFor(() => expect(writes(calls).map((call) => call.path)).toEqual(["entries/e1/approve"])); cleanup();
  calls = open("/entries/e1?company=c1", [k.viewEntries, k.rejectEntry]);
  await click("Reject"); const dialog = within(await screen.findByRole("dialog"));
  await user.type(dialog.getByRole("textbox"), "Wrong bank"); await user.click(dialog.getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "POST", path: "entries/e1/reject", body: { reason: "Wrong bank" } }])); cleanup();
  calls = open("/entries/e1?company=c1", [k.viewEntries, k.reverseEntry], { entry: posted });
  await click("Reverse"); await user.type(await screen.findByRole("textbox", { name: /Reason/ }), "Entered twice"); await click("Send for approval");
  await waitFor(() => expect(writes(calls)[0]).toMatchObject({ path: "entries/e1/reverse", body: { reason: "Entered twice" } }));
});

it("does not offer people their own entry or rate to approve", async () => {
  open("/entries/e1?company=c1", [...Object.values(k)], { entry: { ...entry, createdById: testUserId } });
  expect(await screen.findByText("You prepared this entry, so another person must approve it.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); cleanup();
  open("/rates?company=c1", [k.viewRates, k.approveRate], { rate: { ...rate, createdById: testUserId } });
  expect(await screen.findByText("Another person must approve it")).toBeTruthy();
});

it("offers no reversal of a reversal or of an entry already reversed", async () => {
  for (const link of ["reverses", "reversedBy"]) {
    open("/entries/e1?company=c1", [...Object.values(k)], { entry: { ...posted, [link]: { id: "e2", number: 8, status: 1 } } });
    expect(await screen.findByRole("link", { name: "entry 8" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reverse" })).toBeNull(); cleanup();
  }
});

it("shows the setup actions only with their keys", async () => {
  for (const [path, button, key] of [["?", "New practice company", k.createCompany], ["/accounts?", "New account", k.createAccount], ["/rates?", "New rate", k.createRate]] as const) {
    const all = [...Object.values(k)];
    open(`${path}company=c1`, all); expect(await screen.findByRole("button", { name: button })).toBeTruthy(); cleanup();
    open(`${path}company=c1`, all.filter((item) => item !== key)); await screen.findAllByRole("cell"); expect(screen.queryByRole("button", { name: button })).toBeNull(); cleanup();
  }
  open("/entries?company=c1", [k.viewEntries, k.createEntry]); await screen.findByText("Owner money");
  expect(screen.queryByRole("link", { name: "New entry" })).toBeNull();
});

it("changes an account with the version it read, each step with its own key", async () => {
  const user = userEvent.setup();
  let calls = open("/accounts?company=c1", [k.viewAccounts, k.editAccount]);
  await chooseAction("Actions for 1000", "Rename");
  expect(screen.queryByRole("menuitem", { name: "Close account" })).toBeNull();
  const name = await screen.findByRole("textbox", { name: /Name/ }); await user.clear(name); await user.type(name, "Dollar bank"); await click("Save name");
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "accounts/bank", body: { name: "Dollar bank", version: 3 } }])); cleanup();
  calls = open("/accounts?company=c1", [k.viewAccounts, k.closeAccount]);
  await chooseAction("Actions for 1000", "Close account"); await click("Close account");
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "accounts/bank/close", body: { version: 3 } }])); cleanup();
  calls = open("/accounts?company=c1", [k.viewAccounts, k.editRoles]);
  await chooseAction("Actions for 3000", "Set what it is used for"); await user.click(await screen.findByRole("combobox", { name: /Used for/ }));
  await user.click(await screen.findByRole("option", { name: "Equity" })); await click("Save");
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "accounts/equity/role", body: { version: 0, role: 12 } }]));
});

it("enters a rate the way it is quoted and decides one", async () => {
  const user = userEvent.setup();
  let calls = open("/rates?company=c1", [k.viewRates, k.createRate]);
  await click("New rate"); await user.click(await screen.findByRole("combobox", { name: /Other currency/ })); await user.click(await screen.findByRole("option", { name: "Ghanaian Cedi (GH₵)" }));
  await user.click(await screen.findByRole("radio", { name: "1 Ghanaian Cedi (GH₵)" }));
  await user.type(screen.getByRole("spinbutton", { name: /How much for 1/ }), "0.08"); await user.type(screen.getByRole("textbox", { name: /Source/ }), "Central bank");
  expect(screen.getByText("1 Ghanaian Cedi (GH₵) = 0.08 US Dollar ($)")).toBeTruthy(); await click("Send for approval");
  await waitFor(() => expect(writes(calls)[0]).toMatchObject({ path: "rates", body: { baseCurrencyId: "ghs", quoteCurrencyId: "usd", rate: 0.08, source: "Central bank" } })); cleanup();
  calls = open("/rates?company=c1", [k.viewRates, k.approveRate]);
  await chooseAction(/Actions for the rate/, "Approve"); await click("Approve");
  await waitFor(() => expect(writes(calls).map((call) => call.path)).toEqual(["rates/r1/approve"]));
});

it("adds a person to a company without dropping those already there", async () => {
  const user = userEvent.setup(); const calls = open("", [k.assignPeople]);
  await chooseAction("Actions for Practice Pharma", "People with access");
  const dialog = within(await screen.findByRole("dialog")); const picker = await dialog.findByRole("combobox", { name: /People with access/ });
  await waitFor(() => expect(picker.hasAttribute("disabled")).toBe(false)); await user.click(picker); await user.click(await screen.findByRole("option", { name: "Kofi Example" })); await user.keyboard("{Escape}");
  await user.click(await screen.findByRole("button", { name: "Save access" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "members", body: { userIds: [testUserId, other] } }]));
});

it("shows the trial balance of the chosen company", async () => {
  open("/trial-balance?company=c1", [k.viewStatements]);
  expect(await screen.findByText(/Total debit \$ 20,000.00 · Total credit \$ 20,000.00/)).toBeTruthy();
  expect(screen.getByText("Owner equity")).toBeTruthy(); expect(screen.getByText("Preview, not official books")).toBeTruthy();
});

it("says when the ledger is off, and never swaps in another company's books", async () => {
  open("/accounts", [k.viewAccounts], { off: true });
  expect(await screen.findByText("The finance ledger is not switched on for this system.")).toBeTruthy(); cleanup();
  const calls = open("/accounts?company=gone", [k.viewAccounts]);
  expect(await screen.findByText(/This company was not found, or you have no access to it/)).toBeTruthy();
  expect(calls.some((call) => call.path === "accounts")).toBe(false); cleanup();
  open("/accounts", [k.viewAccounts], { companies: [] });
  expect(await screen.findByText(/You have no access to a company yet/)).toBeTruthy();
});

it("keeps ledger days and totals exact", () => {
  expect(ledgerDate("2026-01-15")).toContain("15");
  expect(dayInBooks(company, new Date(2027, 4, 1)).getMonth()).toBe(11); expect(dayInBooks(company, new Date(2025, 4, 1)).getDate()).toBe(1);
  const line = (side: "0" | "1", amount: number, currencyId = "usd") => ({ account: null, side, currencyId, amount, note: "" });
  expect(entryTotals([line("0", 0.1), line("0", 0.2), line("1", 0.3)], "usd")).toEqual({ debit: 0.3, credit: 0.3 });
  expect(entryTotals([line("0", 12, "ghs"), line("1", 1)], "usd")).toBeNull();
});

it("starts a company from packs and opens its setup", async () => {
  const user = userEvent.setup();
  const calls = open("", [k.createCompany]);
  await click("New practice company"); await click("Create company");
  expect(await screen.findByText("Choose a country, or no country pack")).toBeTruthy(); expect(writes(calls)).toEqual([]);
  await user.type(screen.getByRole("textbox", { name: /Legal name/ }), "New Pharma");
  for (const [field, option] of [[/Country/, "Ghana"], [/Kind of business/, "None, I will add the accounts"], [/Books kept in/, "US Dollar ($)"]] as const) {
    await user.click(screen.getByRole("combobox", { name: field })); await user.click(await screen.findByRole("option", { name: option }));
  }
  await click("Create company");
  await waitFor(() => expect(writes(calls)[0]).toMatchObject({ method: "POST", path: "companies", body: { legalName: "New Pharma", ledgerCurrencyId: "usd", kind: 0, countryPack: "ghana", industryPack: null } }));
});

it("shows what is missing and offers each step only with its key", async () => {
  open("/setup?company=c1", []);
  expect(await screen.findByText("4 missing")).toBeTruthy();
  expect(screen.getAllByRole("img", { name: "Missing" })).toHaveLength(4);
  for (const name of ["Edit", "Edit settings", "Country pack", "People with access"]) expect(screen.queryByRole("button", { name })).toBeNull();
  for (const name of ["Open accounts", "Open rates", "New entry"]) expect(screen.queryByRole("link", { name })).toBeNull();
  cleanup(); open("/setup?company=c1", [k.editSettings]);
  expect(await screen.findByRole("button", { name: "Edit settings" })).toBeTruthy(); expect(screen.getByRole("button", { name: "Country pack" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Industry pack" })).toBeNull(); expect(screen.queryByRole("button", { name: "People with access" })).toBeNull();
  cleanup(); open("/setup?company=c1", [k.assignPeople, k.viewAccounts, k.viewRates]);
  expect(await screen.findByRole("button", { name: "People with access" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Open accounts" }).getAttribute("href")).toBe("/finance-ledger/accounts?company=c1");
  expect(screen.queryByRole("link", { name: "New entry" })).toBeNull(); expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
});

it("saves settings against the version the person saw", async () => {
  const user = userEvent.setup();
  const calls = open("/setup?company=c1", [k.editSettings]);
  await click("Edit"); await user.type(await screen.findByRole("textbox", { name: /Tax number/ }), "T-1");
  await user.click(screen.getByRole("combobox", { name: /Tax currency/ })); await user.click(await screen.findByRole("option", { name: "Ghanaian Cedi (GH₵)" }));
  await click("Save settings");
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "settings", body: { legalName: "Practice Pharma", address: null, taxNumber: "T-1", invoiceCurrencyId: null, taxCurrencyId: "ghs", rateMaxAgeDays: 7, version: 4 } }]));
});

it("shows what a pack adds and leaves alone before applying it", async () => {
  const calls = open("/setup?company=c1", [k.editSettings]);
  await click("Country pack");
  expect(await screen.findByText("Adds 1 account")).toBeTruthy(); expect(screen.getByText(/already has this use/)).toBeTruthy(); expect(screen.getByText(/Not checked by an adviser yet/)).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await click("Apply pack");
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "POST", path: "packs", body: { key: "ghana", packVersion: 2, version: 4 } }]));
});
