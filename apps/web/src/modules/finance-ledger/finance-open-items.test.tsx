// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { EntryDetailPage } from "./components/entry-detail-page";
import { EntryFormPage } from "./components/entry-form-page";
import { OpenItemsPage } from "./components/open-items-page";
import { PartiesPage } from "./components/parties-page";
import { companySchema, entryFormSchema, ledgerKeys as k } from "./lib/ledger";
import { amountToOffer, matchProblem, openItemSchema, readItemChoice, sameCurrencyTotal } from "./lib/open-items";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { vi.useRealTimers(); cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [] };
const none = { notDue: 0, days1To30: 0, days31To60: 0, days61To90: 0, over90: 0, unmatched: 0, total: 0 };
const ageing = (agrees = true) => ({ rows: [{ partyId: "p1", name: "Example Pharmacy", ...none, days1To30: 4000, unmatched: -100, total: 3900 }, { partyId: null, name: "Not named", ...none, over90: 25, total: 25 }], total: { ...none, days1To30: 4000, over90: 25, unmatched: -100, total: 3925 }, agrees,
  controls: [{ accountId: "ar", number: "1200", name: "Customers", items: 3925, ledger: agrees ? 3925 : 3900 }] });
const invoice = { id: "i1", entryId: "e1", entryNumber: 11, accountId: "ar", accountName: "Customers", partyId: "p1", party: "Example Pharmacy", date: "2026-02-10", dueDate: "2026-02-26", daysLate: 2, document: "INV-1", description: "Goods delivered", side: 0, isDocument: true, currency: dollar, currencyAmount: 9000, currencyOpen: 4000, amount: 9000, open: 4000 };
const money = { ...invoice, id: "m1", entryId: "e2", entryNumber: 12, date: "2026-02-20", dueDate: null, daysLate: 0, document: "PAY-1", description: "Customer pays", side: 1, isDocument: false, currencyAmount: 100, currencyOpen: 100, amount: 100, open: 100 };
const second = { ...money, id: "m2", entryId: "e3", entryNumber: 13, document: null, currencyAmount: 5000, currencyOpen: 5000, amount: 5000, open: 5000 };
const foreign = { ...money, id: "m3", document: "PAY-GH", currency: cedi, currencyAmount: 1250, currencyOpen: 1250 };
const settled = { ...invoice, id: "i0", document: "INV-0", currencyOpen: 0, open: 0, daysLate: 0 };
const matches = [{ id: "x1", date: "2026-02-20", currencyAmount: 5000, amount: 5000, isUndo: false, isUndone: false, canUndo: true, automatic: true, reason: null, createdBy: "Ada Mensah", createdAt: "2026-02-20T09:00:00Z", with: [{ entryId: "e9", entryNumber: 9, document: "PAY-0", description: "Customer pays" }] },
  { id: "x2", date: "2026-02-21", currencyAmount: -10, amount: -10, isUndo: true, isUndone: false, canUndo: false, automatic: false, reason: "Wrong invoice", createdBy: "Kofi Example", createdAt: "2026-02-21T09:00:00Z", with: [{ entryId: "e8", entryNumber: 8, document: null, description: "" }] }];
const party = { id: "p1", name: "Example Pharmacy", paymentDays: 30, version: 2 };
const accounts = [{ id: "ar", number: "1200", name: "Customers", type: 0, role: 1, control: 1, group: 1, isClosed: false, version: 0 }, { id: "sales", number: "4000", name: "Sales", type: 3, role: 13, control: null, group: 5, isClosed: false, version: 0 }];
const entry = { id: "e1", number: 11, date: "2026-02-10", reason: "Goods sold", status: 1, total: 80, createdById: "x", createdBy: "Clerk", createdAt: "2026-02-10T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null, reverses: null, reversedBy: null,
  lines: [{ id: "l1", accountNumber: "1200", accountName: "Customers", debit: 80, credit: 0, currency: dollar, currencyAmount: 80, rate: null, rateDate: null, note: null, party: "Example Pharmacy", document: "INV-1", dueDate: "2026-02-26" }, { id: "l2", accountNumber: "4000", accountName: "Sales", debit: 0, credit: 80, currency: dollar, currencyAmount: 80, rate: null, rateDate: null, note: null }] };

interface Call { method: string; path: string; query: Record<string, string>; body: object | null }
interface Answers { agrees?: boolean; fits?: object[]; gain?: number; earliest?: string; refuse?: string }
function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); const query = Object.fromEntries(url.searchParams);
    calls.push({ method: input.method, path, query, body: input.body ? await input.clone().json() : null });
    if (path === "companies") return Response.json([company]);
    if (path === "currencies") return Response.json([dollar, cedi]);
    if (path === "accounts") return Response.json(accounts);
    if (path === "entries/e1") return Response.json(entry);
    if (path === "matches/preview") return Response.json({ exchangeGain: answers.gain ?? 0, earliestDate: answers.earliest ?? "2026-02-20" });
    if (path === "matches" && answers.refuse) return Response.json({ errors: [{ code: "FinanceLedger.MatchAmount", description: answers.refuse }] }, { status: 409 });
    if (path === "parties" && input.method === "GET") return page([party]);
    if (input.method !== "GET") return Response.json("e1");
    if (path.endsWith("/ageing")) return Response.json(ageing(answers.agrees));
    if (path.endsWith("/matches")) return Response.json(matches);
    if (path === "receivables" || path === "payables") return page(query.matchWith ? answers.fits ?? [money, second] : query.settledToo === "true" ? [invoice, money, settled] : [invoice, money]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/open-items", element: <OpenItemsPage /> }, { path: "/finance-ledger/parties", element: <PartiesPage /> }, { path: "/finance-ledger/entries/new", element: <EntryFormPage /> },
    { path: "/finance-ledger/entries/:id", element: <EntryDetailPage /> }, { path: "/finance-ledger/accounts/:id/movements", element: <p>Movements</p> }, { path: "/finance-ledger", element: <p>Companies</p> }] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const follow = async (name: string) => { await userEvent.click(await screen.findByRole("link", { name })); };
const all = Object.values(k);
const without = (key: string) => all.filter((item) => item !== key);
const list = "/open-items?company=c1&view=customers&asOf=2026-02-28&party=p1";
const act = (item: string, action: string) => chooseAction(`Actions for ${item}`, action);

it("opens open items with the key of either tab, and never without the company key", () => {
  const can = (permissions: string[]) => { const rule = routeAccessRule(modules, "/finance-ledger/open-items"); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  expect(can([k.viewCompanies, k.viewPayables])).toBe(true); expect(can([k.viewCompanies, k.viewReceivables])).toBe(true);
  expect(can(all.filter((key) => key !== k.viewPayables && key !== k.viewReceivables))).toBe(false); expect(can(without(k.viewCompanies))).toBe(false);
});

it("shows what customers owe beside the ledger, and leads to one name's items", async () => {
  const { last, router } = open("/open-items?company=c1&asOf=2026-02-28", [k.viewReceivables, k.viewPayables, k.viewEntries]);
  const table = within(await screen.findByRole("table", { name: "What customers owe" }));
  expect(last("receivables/ageing")?.query).toEqual({ asOf: "2026-02-28" }); expect(last("payables/ageing")).toBeUndefined();
  expect(table.getByRole("row", { name: /Example Pharmacy/ }).textContent).toBe("Example Pharmacy4,000.00(100.00)3,900.00"); expect(table.getByRole("row", { name: /^Total/ }).textContent).toContain("3,925.00");
  expect(screen.getByText(/^Agrees with the ledger:/).textContent).toContain("$ 3,925.00"); expect(screen.getByRole("link", { name: "1200 Customers" }).getAttribute("href")).toBe("/finance-ledger/accounts/ar/movements?company=c1&to=2026-02-28");
  await follow("Not named"); await waitFor(() => expect(last("receivables")?.query).toMatchObject({ unnamed: "true", asOf: "2026-02-28" })); expect(last("receivables")?.query.partyId).toBeUndefined();
  await click("Back to all names"); await follow("Example Pharmacy"); expect(await screen.findByText("2 days late")).toBeTruthy(); expect(last("receivables")?.query).toMatchObject({ partyId: "p1", settledToo: "false" });
  expect(new URLSearchParams(router.state.location.search).get("party")).toBe("p1");
  await userEvent.click(screen.getByRole("checkbox", { name: "Show settled items too" })); expect(await screen.findByText("Settled")).toBeTruthy(); expect(last("receivables")?.query.settledToo).toBe("true");
});

it("says loudly when the items and the ledger differ", async () => {
  open("/open-items?company=c1&asOf=2026-02-28", [k.viewReceivables], { agrees: false });
  expect((await screen.findByText(/^Does not agree with the ledger:/)).textContent).toContain("the items add up to $ 3,925.00"); expect(screen.queryByRole("link", { name: "1200 Customers" })).toBeNull();
});

it("shows each tab only with its key and asks nothing of the other", async () => {
  const suppliers = open("/open-items?company=c1&view=customers", without(k.viewReceivables));
  await screen.findByRole("table", { name: "What suppliers and other creditors are owed" }); expect(screen.queryByRole("button", { name: "Customers" })).toBeNull();
  await click("Claims on suppliers"); await waitFor(() => expect(suppliers.last("payables/ageing")?.query.claims).toBe("true")); expect(suppliers.calls.some((call) => call.path.startsWith("receivables"))).toBe(false); cleanup();
  const customers = open("/open-items?company=c1&view=suppliers", without(k.viewPayables));
  await screen.findByRole("table", { name: "What customers owe" }); expect(screen.queryByRole("button", { name: "Suppliers" })).toBeNull(); expect(customers.calls.some((call) => call.path.startsWith("payables"))).toBe(false);
});

it("matches one invoice with several payments, a part of one of them", async () => {
  const { writes, last } = open(list, [k.viewReceivables, k.matchItems]);
  await act("INV-1", "Match with a payment or credit"); await userEvent.click(await screen.findByRole("checkbox", { name: "Match with PAY-1" }));
  expect(last("receivables")?.query).toMatchObject({ matchWith: "i1", asOf: "2026-12-31" });
  await userEvent.click(screen.getByRole("checkbox", { name: "Match with Entry 13" }));
  const amount = screen.getByRole("spinbutton", { name: "Amount of Entry 13" }); expect(amount).toHaveProperty("value", "3900"); expect(screen.getByText("Matching $ 4,000.00 of $ 4,000.00")).toBeTruthy();
  await userEvent.clear(amount); await click("Match"); expect(await screen.findByText("Enter an amount above zero for Entry 13.")).toBeTruthy();
  await userEvent.type(amount, "6000"); await click("Match"); expect(await screen.findByText("Entry 13 has less than that open.")).toBeTruthy(); expect(writes()).toEqual([]);
  await userEvent.clear(amount); await userEvent.type(amount, "1500.5"); await click("Match"); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(writes().map((call) => call.path)).toEqual(["matches/preview", "matches"]);
  expect(last("matches")?.body).toMatchObject({ exchangeGain: 0, items: [{ id: "i1", amount: 1600.5 }, { id: "m1", amount: 100 }, { id: "m2", amount: 1500.5 }] });
});

it("shows an exchange difference before posting it, and takes it back when an amount changes", async () => {
  const { writes, last } = open(list, [k.viewReceivables, k.matchItems], { fits: [foreign], gain: -3.5 });
  await act("INV-1", "Match with a payment or credit"); await userEvent.click(await screen.findByRole("checkbox", { name: "Match with PAY-GH" }));
  const own = screen.getByRole("spinbutton", { name: "How much of INV-1 ($)" }); expect(own).toHaveProperty("value", ""); await click("Match"); expect(await screen.findByText("Enter how much of INV-1 this is.")).toBeTruthy(); expect(writes()).toEqual([]); await userEvent.type(own, "100"); await click("Match");
  expect(await screen.findByText(/loss of \$ 3.50/)).toBeTruthy(); expect(writes().map((call) => call.path)).toEqual(["matches/preview"]);
  await userEvent.type(own, "0"); expect(screen.queryByText(/loss of/)).toBeNull(); await click("Match"); await click("Match and post the loss");
  await waitFor(() => expect(last("matches")?.body).toMatchObject({ exchangeGain: -3.5, items: [{ id: "i1", amount: 1000 }, { id: "m3", amount: 1250 }] }));
});

it("moves the date to the first day a match can have, and shows the server's reason when it refuses", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 1, 28, 12));
  const later = open(list, [k.viewReceivables, k.matchItems], { earliest: "2026-12-30" });
  await act("INV-1", "Match with a payment or credit"); await userEvent.click(await screen.findByRole("checkbox", { name: "Match with PAY-1" })); await click("Match");
  expect(await screen.findByText(/The date moved to the first day/)).toBeTruthy(); expect(later.last("matches")).toBeUndefined(); await click("Match"); await waitFor(() => expect(later.last("matches")?.body).toMatchObject({ date: "2026-12-30" })); cleanup();
  const refused = open(list, [k.viewReceivables, k.matchItems], { refuse: "Only 50.00 of an item is still open. Refresh and try again." });
  await act("PAY-1", "Match with invoices"); await userEvent.click(await screen.findByRole("checkbox", { name: "Match with Entry 13" })); await click("Match"); expect(await screen.findByText(/Only 50.00 of an item/)).toBeTruthy();
  await click("Match"); await waitFor(() => expect(refused.writes().filter((call) => call.path === "matches")).toHaveLength(2)); const ids = refused.writes().map((call) => call.body && "requestId" in call.body ? call.body.requestId : null); expect(new Set(ids).size).toBe(1);
});

it("offers matching and undoing only with their keys", async () => {
  open(list, without(k.matchItems)); await openMenu("Actions for INV-1"); expect(await screen.findByRole("menuitem", { name: "See what it was matched with" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: /^Match with/ })).toBeNull(); cleanup();
  const denied = open(list, without(k.undoMatch)); await act("INV-1", "See what it was matched with"); expect(await screen.findByText(/Matched \$ 5,000.00/)).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Undo/ })).toBeNull(); expect(denied.writes()).toEqual([]);
});

it("shows what an item was matched with and undoes a match with a reason", async () => {
  const { writes } = open(list, [k.viewReceivables, k.undoMatch]); await act("INV-1", "See what it was matched with");
  expect(await screen.findByText(/Opened again \$ 10.00/)).toBeTruthy(); expect(screen.getByText(/Wrong invoice/)).toBeTruthy(); expect(screen.getAllByRole("button", { name: /^Undo/ })).toHaveLength(1);
  await click(/^Undo the match of/); await click("Undo match"); expect(await screen.findByText("Give the reason")).toBeTruthy(); expect(writes()).toEqual([]);
  await userEvent.type(screen.getByRole("textbox", { name: /Reason/ }), "Paid another invoice"); await click("Undo match"); await waitFor(() => expect(writes()[0]).toMatchObject({ path: "matches/x1/undo", body: { reason: "Paid another invoice" } }));
});

it("adds and edits a name, each with its own key", async () => {
  const adding = open("/parties?company=c1", [k.viewParties, k.createParty]); await click("New name"); await userEvent.type(await screen.findByRole("textbox", { name: /Name/ }), " Corner Shop "); await click("Save");
  await waitFor(() => expect(adding.writes()).toMatchObject([{ method: "POST", path: "parties", body: { name: "Corner Shop", paymentDays: 30 } }])); cleanup();
  const editing = open("/parties?company=c1", [k.viewParties, k.editParty]); await act("Example Pharmacy", "Edit"); const days = await screen.findByRole("spinbutton", { name: /Payment days/ }); await userEvent.clear(days); await userEvent.type(days, "45"); await click("Save");
  await waitFor(() => expect(editing.writes()).toMatchObject([{ method: "PUT", path: "parties/p1", body: { name: "Example Pharmacy", paymentDays: 45, version: 2 } }])); expect(screen.queryByRole("button", { name: "New name" })).toBeNull(); cleanup();
  open("/parties?company=c1", without(k.createParty).filter((key) => key !== k.editParty)); await screen.findByText("Example Pharmacy"); expect(screen.queryByRole("button", { name: "New name" })).toBeNull(); expect(screen.queryByRole("button", { name: "Actions for Example Pharmacy" })).toBeNull();
});

it("asks whose item a line is only on an account that holds open items", async () => {
  const user = userEvent.setup(); const { writes } = open("/entries/new?company=c1", [k.viewAccounts, k.createEntry, k.viewParties]);
  await user.type(await screen.findByRole("textbox", { name: /What it is for/ }), "Goods sold"); expect(screen.queryByRole("textbox", { name: "Document for line 1" })).toBeNull();
  for (const [line, name] of [[1, "1200 Customers"], [2, "4000 Sales"]] as const) { await user.click(screen.getByRole("combobox", { name: `Account for line ${line}` })); await user.click(await screen.findByRole("option", { name })); await user.type(screen.getByRole("spinbutton", { name: `Amount for line ${line}` }), "80"); }
  expect(screen.queryByRole("textbox", { name: "Document for line 2" })).toBeNull(); await user.type(screen.getByRole("textbox", { name: "Document for line 1" }), "INV-1"); await click("Send for approval");
  expect(await screen.findByText("Choose the customer or supplier")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.click(screen.getByRole("combobox", { name: "Customer or supplier for line 1" })); await user.click(await screen.findByRole("option", { name: "Example Pharmacy" })); await click("Send for approval");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "entries", body: { lines: [{ accountId: "ar", partyId: "p1", document: "INV-1", dueDate: null }, { accountId: "sales" }] } })); cleanup();
  open("/entries/new?company=c1", without(k.viewParties)); await user.click(await screen.findByRole("combobox", { name: "Account for line 1" })); await user.click(await screen.findByRole("option", { name: "1200 Customers" })); expect(await screen.findByText(/You need access to the list of customers and suppliers/)).toBeTruthy();
});

it("shows the name, document and due date on an entry", async () => {
  open("/entries/e1?company=c1", [k.viewEntries]); expect((await screen.findByText(/^Example Pharmacy · INV-1 · due/)).textContent).toContain("2026");
});

it("keeps amounts exact and never offers more than is open", () => {
  const books = companySchema.parse(company); const [bill, pay, big, other] = [invoice, money, second, foreign].map((item) => openItemSchema.parse(item)); if (!bill || !pay || !big || !other) throw new Error("Missing item");
  expect(sameCurrencyTotal(bill, [{ item: pay, amount: 0.1 }, { item: big, amount: 0.2 }])).toBe(0.3); expect(sameCurrencyTotal(bill, [{ item: other, amount: 1 }])).toBeNull();
  expect(amountToOffer(bill, big, [{ item: pay, amount: 100 }])).toBe(3900); expect(amountToOffer(bill, pay, [{ item: big, amount: 5000 }])).toBe(0); expect(amountToOffer(bill, other, [])).toBe(1250);
  expect(matchProblem(bill, 0, [])).toBe("Choose what to match it with."); expect(matchProblem(bill, null, [{ item: other, amount: 5 }])).toBe("Enter how much of INV-1 this is."); expect(matchProblem(bill, 4001, [{ item: big, amount: 4001 }])).toBe("INV-1 has less than that open."); expect(matchProblem(bill, 4000, [{ item: big, amount: 4000 }])).toBeNull();
  expect(readItemChoice(new URLSearchParams("asOf=2026-02-31"), books, () => true, new Date(2027, 5, 1))).toMatchObject({ asOf: "2026-12-31", party: null, view: { view: "customers" } });
  const line = { account: { value: "ar", label: "" }, side: "0", currencyId: "usd", amount: 1, note: "", party: null, document: "", dueDate: null, centre: null, needsCentre: false }; const form = (named: boolean) => entryFormSchema.safeParse({ date: new Date(), reason: "x", lines: [{ ...line, named }, { ...line, named: false }] }).success;
  expect([form(false), form(true)]).toEqual([true, false]);
});
