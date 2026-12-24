// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { BatchCostPage } from "./components/batch-cost-page";
import { EntryDetailPage } from "./components/entry-detail-page";
import { ProductionRatesPage } from "./components/production-rates-page";
import { SetupPage } from "./components/setup-page";
import { StockValuePage } from "./components/stock-value-page";
import { companySchema, ledgerKeys as k } from "./lib/ledger";
import { amountOf, readStockChoice, unitCost } from "./lib/stock";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
const row = (place: number, batches: number, value: number, withoutBatch = 0) => ({ place, batches, value, actualCost: value, withoutBatch, ledger: value + withoutBatch });
const stock = (agrees = true) => { const places = [row(6, 0, 0), row(7, 1, 5040), row(8, 0, 0), row(9, 1, 1775, 25)]; return { asOf: "2026-02-28", currency: dollar, method: 0, agrees, places, total: { place: null, batches: 2, value: 6815, actualCost: 6815, withoutBatch: 25, ledger: agrees ? 6840 : 6900 } }; };
const batches = [{ id: "b1", number: "TB-2601", item: "Example tablets", unit: "pack", place: 9, quantity: 2500, value: 1775, actualCost: 1780 }, { id: "b2", number: "TB-2602", item: "Example tablets", unit: "pack", place: 8, quantity: 0, value: 12, actualCost: 12 }];
const cost = { id: "b1", number: "TB-2601", item: "Example tablets", unit: "pack", currency: dollar, produced: true, inProgress: false, quantity: 9000, cost: 6390, parts: [{ part: 2, cost: 4950 }, { part: 3, cost: 800 }, { part: 4, cost: 550 }, { part: 5, cost: 90 }],
  places: [{ place: 9, quantity: 2500, cost: 1775 }, { place: 14, quantity: 6000, cost: 4260 }, { place: 15, quantity: 500, cost: 355 }], madeFrom: [{ id: "m1", number: "RM-2601-A", item: "Active ingredient", quantity: 450, unit: "kg", cost: 5040 }], usedIn: [] };
const material = { ...cost, id: "m1", number: "RM-2601-A", item: "Active ingredient", unit: "kg", produced: false, quantity: 900, cost: 10080, parts: [{ part: 0, cost: 9000 }], places: [{ place: 7, quantity: 450, cost: 5040 }], madeFrom: [], usedIn: [{ id: "b1", number: "TB-2601", item: "Example tablets", quantity: 450, unit: "kg", cost: 5040 }] };
const move = { id: "v1", date: "2026-02-05", entry: { id: "e1", number: 13, status: 1 }, source: 12, reference: "FREIGHT-1", batchId: "b1", batch: "TB-2601", item: "Example tablets", unit: "pack", place: 9, quantity: 0, value: 25, actualCost: 25, part: 5, from: "RM-2601-A" };
const sold = { ...move, id: "v2", place: 9, quantity: -6000, value: -4200, actualCost: -4200, part: null, from: null, source: null, reference: null };
const rate = { id: "r1", kind: 0, workCentre: "Tablet line", monthlyCost: 800, normalHours: 160, hourlyRate: 5, fromDate: "2026-01-01", status: 0, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null };
const entry = { id: "e1", number: 13, date: "2026-02-05", reason: "Late freight", status: 1, total: 25, createdById: "x", createdBy: "Clerk", createdAt: "2026-02-05T09:00:00Z", lines: [], stock: [move, sold] };
const checks = { ready: true, checks: [{ code: 13, state: 1, detail: "No labour or overhead rate is approved." }] };

interface Call { method: string; path: string; query: Record<string, string>; body: object | null }
interface Answers { agrees?: boolean; refuse?: string; own?: boolean; company?: object }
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
    if (input.method !== "GET") return answers.refuse ? Response.json({ errors: [{ code: "FinanceLedger.RateDay", description: answers.refuse }] }, { status: 409 }) : Response.json("r9");
    if (path === "companies") return Response.json([{ ...company, ...answers.company }]);
    if (path === "currencies") return Response.json([dollar]);
    if (path === "readiness") return Response.json(checks);
    if (path === "stock-value") return Response.json(stock(answers.agrees));
    if (path === "stock-value/batches") return page(batches);
    if (path === "stock-value/batches/b1") return Response.json(cost);
    if (path === "stock-value/batches/m1") return Response.json(material);
    if (path.endsWith("/history")) return page([move, sold]);
    if (path === "production-rates") return page([rate]);
    if (path === "entries/e1") return Response.json(entry);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/stock-value", element: <StockValuePage /> }, { path: "/finance-ledger/stock-value/:id", element: <BatchCostPage /> }, { path: "/finance-ledger/production-rates", element: <ProductionRatesPage /> },
    { path: "/finance-ledger/entries/:id", element: <EntryDetailPage /> }, { path: "/finance-ledger/setup", element: <SetupPage /> }] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const all = Object.values(k);
const without = (key: string) => all.filter((item) => item !== key);
const rateMenu = /^Actions for Labour of Tablet line/;

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, path); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const [path, key] of [["/finance-ledger/stock-value", k.viewStockValue], ["/finance-ledger/stock-value/b1", k.viewStockValue], ["/finance-ledger/production-rates", k.viewProductionRates]] as const) {
    expect(can(path, [k.viewCompanies, key])).toBe(true); expect(can(path, without(key))).toBe(false); expect(can(path, without(k.viewCompanies))).toBe(false);
  }
});

it("shows the value beside the ledger, and the batches of one place and day", async () => {
  const { last, router } = open("/stock-value?company=c1&asOf=2026-02-28", [k.viewStockValue]);
  const places = within(await screen.findByRole("group", { name: "Batches in" }));
  expect(screen.getByText(/^Agrees with the ledger: \$ 6,840.00/).textContent).toContain("average cost of the item");
  expect(places.getByRole("button", { name: /^Finished goods/ }).textContent).toBe("Finished goods1,800.001 batch25.00 without a batch"); expect(places.getByRole("button", { name: /^All places/ }).textContent).toBe("All places6,840.002 batches25.00 without a batch"); expect(places.queryByText(/^Ledger:/)).toBeNull();
  expect(screen.getByText(/^Without a batch: entries by hand/)).toBeTruthy();
  expect((await screen.findByRole("link", { name: "TB-2601" })).getAttribute("href")).toBe("/finance-ledger/stock-value/b1?company=c1"); expect(screen.getByText("2,500 pack")).toBeTruthy();
  expect(last("stock-value")?.query).toEqual({ asOf: "2026-02-28" }); expect(last("stock-value/batches")?.query).toEqual({ asOf: "2026-02-28", page: "1", pageSize: "20" });
  await click(/^In production/); await waitFor(() => expect(last("stock-value/batches")?.query).toMatchObject({ place: "8", asOf: "2026-02-28" }));
  expect(Object.fromEntries(new URLSearchParams(router.state.location.search))).toEqual({ company: "c1", asOf: "2026-02-28", place: "production" });
  await click(/^All places/); await waitFor(() => expect(last("stock-value/batches")?.query.place).toBeUndefined());
});

it("keeps the search when the place changes", async () => {
  const { last, router } = open("/stock-value?company=c1&asOf=2026-02-28&q=TB", [k.viewStockValue]);
  await waitFor(() => expect(last("stock-value/batches")?.query.searchQuery).toBe("TB")); await click(/^Finished goods/);
  await waitFor(() => expect(last("stock-value/batches")?.query).toMatchObject({ searchQuery: "TB", place: "9" })); expect(new URLSearchParams(router.state.location.search).get("q")).toBe("TB");
});

it("says loudly when the batches and the ledger differ", async () => {
  open("/stock-value?company=c1&asOf=2026-02-28", [k.viewStockValue], { agrees: false });
  expect((await screen.findByText(/^Does not agree with the ledger/)).textContent).toContain("the accounts say $ 6,900.00, the stock $ 6,840.00"); expect(screen.getByText("Ledger: 6,900.00")).toBeTruthy();
});

it("explains the cost of a production batch from both sides, and links entries only with their key", async () => {
  open("/stock-value/b1?company=c1", [k.viewStockValue, k.viewEntries]);
  const what = within(await screen.findByRole("table", { name: "What it cost" })); const where = within(screen.getByRole("table", { name: "Where that cost is now" }));
  expect(what.getByRole("row", { name: /^Total/ }).textContent).toBe("Total$ 6,390.00"); expect(where.getByRole("row", { name: /^Total/ }).textContent).toBe("Total$ 6,390.00");
  expect(where.getByRole("row", { name: /^Sold/ }).textContent).toBe("Sold6,000 pack$ 4,260.00"); expect(screen.getByText("$ 0.71")).toBeTruthy(); expect(screen.getByText("Completed")).toBeTruthy();
  expect(within(screen.getByRole("table", { name: "Made from" })).getByRole("link", { name: "RM-2601-A" }).getAttribute("href")).toBe("/finance-ledger/stock-value/m1?company=c1");
  const history = within(await screen.findByRole("table", { name: "History" })); expect(await history.findByText("(6,000 pack)")).toBeTruthy(); expect(history.getByText("Costs that came late from RM-2601-A")).toBeTruthy(); expect(history.getByText("Reversal")).toBeTruthy();
  expect(history.getAllByRole("link", { name: "Entry 13" })[0]?.getAttribute("href")).toBe("/finance-ledger/entries/e1?company=c1"); cleanup();
  open("/stock-value/b1?company=c1", without(k.viewEntries)); await screen.findByRole("table", { name: "What it cost" }); await screen.findAllByText("Entry 13"); expect(screen.queryByRole("link", { name: "Entry 13" })).toBeNull();
});

it("counts material used in batches as a place its cost went to", async () => {
  open("/stock-value/m1?company=c1", [k.viewStockValue]); const where = within(await screen.findByRole("table", { name: "Where that cost is now" }));
  expect(where.getByRole("row", { name: /^Used in batches/ }).textContent).toBe("Used in batches450 kg$ 5,040.00"); expect(screen.getByRole("table", { name: "Used in" })).toBeTruthy(); expect(screen.queryByText("Completed")).toBeNull();
});

it("lists the batches of an entry, and links them only with the stock key", async () => {
  open("/entries/e1?company=c1", [k.viewEntries, k.viewStockValue]); expect((await screen.findAllByRole("link", { name: "TB-2601" }))[0]?.getAttribute("href")).toBe("/finance-ledger/stock-value/b1?company=c1"); expect(screen.getByText("($ 4,200.00)")).toBeTruthy(); cleanup();
  open("/entries/e1?company=c1", without(k.viewStockValue)); await screen.findByRole("table", { name: "Batches of this entry" }); expect(screen.queryByRole("link", { name: "TB-2601" })).toBeNull();
});

it("enters a production rate only with its key, and shows the server's reason when it refuses", async () => {
  const user = userEvent.setup(); const { writes } = open("/production-rates?company=c1", [k.viewProductionRates, k.createProductionRate], { refuse: "This work centre already has a rate from that day." });
  await click("New rate"); await click("Send for approval"); expect(await screen.findByText("Choose labour or overhead")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.click(screen.getByRole("combobox", { name: /Cost of/ })); await user.click(await screen.findByRole("option", { name: "Overhead" })); await user.type(screen.getByRole("textbox", { name: /Work centre/ }), "Tablet line");
  await user.type(screen.getByRole("spinbutton", { name: /Cost of a month/ }), "600"); await user.type(screen.getByRole("spinbutton", { name: /Hours in a normal month/ }), "120"); expect(screen.getByText(/One hour costs a batch 5 US Dollar/)).toBeTruthy();
  await click("Send for approval"); expect(await screen.findByText("This work centre already has a rate from that day.")).toBeTruthy(); expect(writes()).toMatchObject([{ method: "POST", path: "production-rates", body: { kind: 1, workCentre: "Tablet line", monthlyCost: 600, normalHours: 120 } }]); cleanup();
  open("/production-rates?company=c1", without(k.createProductionRate)); await screen.findByText("Tablet line"); expect(screen.queryByRole("button", { name: "New rate" })).toBeNull();
});

it("approves and rejects a rate, each with its own key", async () => {
  const approving = open("/production-rates?company=c1", [k.viewProductionRates, k.approveProductionRate]); await screen.findByText("Tablet line"); await chooseAction(rateMenu, "Approve"); await click("Approve"); await waitFor(() => expect(approving.writes()).toMatchObject([{ path: "production-rates/r1/approve" }])); cleanup();
  const rejecting = open("/production-rates?company=c1", [k.viewProductionRates, k.rejectProductionRate]); await screen.findByText("Tablet line"); await chooseAction(rateMenu, "Reject"); await userEvent.type(await screen.findByRole("textbox", { name: /Reason/ }), "Wrong hours"); await click("Reject");
  await waitFor(() => expect(rejecting.writes()).toMatchObject([{ path: "production-rates/r1/reject", body: { reason: "Wrong hours" } }])); cleanup();
  open("/production-rates?company=c1", without(k.approveProductionRate)); await screen.findByText("Tablet line"); await openMenu(rateMenu); expect(await screen.findByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); cleanup();
  open("/production-rates?company=c1", without(k.rejectProductionRate)); await screen.findByText("Tablet line"); await openMenu(rateMenu); expect(await screen.findByRole("menuitem", { name: "Approve" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Reject" })).toBeNull();
});

it("changes the cost method only until goods have moved, and leads from the check to the rates", async () => {
  const early = open("/setup?company=c1", [k.editSettings, k.viewProductionRates]); expect((await screen.findByRole("link", { name: "Open rates" })).getAttribute("href")).toBe("/finance-ledger/production-rates?company=c1"); expect(screen.getByText("Average cost of the item")).toBeTruthy();
  await click("Edit"); await userEvent.click(await screen.findByRole("radio", { name: "The cost of each batch itself" })); await click("Save settings"); await waitFor(() => expect(early.last("settings")?.body).toMatchObject({ stockCostMethod: 1, version: 1 })); cleanup();
  const moved = open("/setup?company=c1", [k.editSettings], { company: { stockCostMethod: 1, stockCostMethodFixed: true } }); expect(await screen.findByText("Cost of each batch (fixed, because goods have moved)")).toBeTruthy(); expect(screen.queryByRole("link", { name: "Open rates" })).toBeNull();
  await click("Edit"); await screen.findByRole("textbox", { name: /Legal name/ }); expect(screen.queryByRole("radio", { name: "The cost of each batch itself" })).toBeNull(); await click("Save settings"); await waitFor(() => expect(moved.last("settings")?.body).not.toHaveProperty("stockCostMethod"));
});

it("reads the address safely and never divides by nothing", () => {
  const books = companySchema.parse(company);
  expect(readStockChoice(new URLSearchParams("asOf=2026-02-31&place=moon"), books, new Date(2027, 5, 1))).toEqual({ asOf: "2026-12-31", place: null }); expect(readStockChoice(new URLSearchParams("place=quarantine"), books).place).toBe(6);
  expect(unitCost({ quantity: 0, cost: 5 })).toBeNull(); expect(unitCost({ quantity: 4, cost: 5 })).toBe(1.25); expect(amountOf(0.00001, "kg")).not.toBe("0 kg");
});
