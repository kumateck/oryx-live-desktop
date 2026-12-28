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
import { BatchCostPage } from "./components/batch-cost-page";
import { BatchProfitPage } from "./components/batch-profit-page";
import { EntryDetailPage } from "./components/entry-detail-page";
import { RecallDetailPage } from "./components/recall-detail-page";
import { RecallPage } from "./components/recall-page";
import { TraceDetailPage } from "./components/trace-detail-page";
import { TracePage } from "./components/trace-page";
import { companySchema, ledgerKeys as k } from "./lib/ledger";
import { marginText, readDay, readProfitChoice, readTraceView } from "./lib/trace";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

// The sample story of the server, with the same figures as its own tests.
const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: true };
const link = (id: string, number: number) => ({ id, number, status: 1 });
const paid = { date: "2026-02-20", amount: 5000, entries: [link("e17", 17)] };
const sale = { entry: link("e11", 11), date: "2026-01-27", source: 9, document: "SAMPLE-11", partyId: "p1", party: "Example Pharmacy Group", dueDate: "2026-02-26", amount: 9000, owed: 4000, settled: [paid], sales: 9000, cost: 4260, shared: false,
  goods: [{ batchId: "b1", batch: "TB-2601", item: "Example tablets", unit: "pack", quantity: 6000, sales: 9000, cost: 4260 }] };
const second = { ...sale, entry: link("e12", 12), document: "INV-2", party: "Other Pharmacy", partyId: "p2", amount: 1200, sales: 700, cost: 300, owed: 1200, settled: [], shared: true };
const batch = { id: "b1", number: "TB-2601", item: "Example tablets", unit: "pack", quantity: 9000, cost: 6390, inProgress: false, usedIn: [] };
const material = { id: "m1", number: "RM-2601-A", item: "Active ingredient", unit: "kg", quantity: 900, cost: 10080, inProgress: false, usedIn: [{ id: "b1", number: "TB-2601", quantity: 450, unit: "kg", cost: 5040 }] };
const bill = { entry: link("e3", 3), date: "2026-01-06", source: 2, document: "SAMPLE-03", partyId: "s1", party: "Example Chemicals Ltd", dueDate: "2026-02-05", amount: 10000, owed: 0, settled: [], forTheseGoods: 9000, batches: ["RM-2601-A"] };
const trace = { id: "e11", kind: 0, number: "SAMPLE-11", name: "Delivery", currency: dollar, sales: [sale], batches: [batch], materials: [material], bills: [bill, { ...bill, entry: link("e9", 9), document: "WHOLE-1", forTheseGoods: null }],
  entries: [{ entry: link("e3", 3), date: "2026-01-06", source: 2, reference: "SAMPLE-03", description: "Supplier invoice", total: 10000 }, { entry: link("e11", 11), date: "2026-01-27", source: null, reference: null, description: "By hand", total: 13200 }] };
const recall = { id: "m1", number: "RM-2601-A", item: "Active ingredient", asOf: "2026-02-28", currency: dollar, inStock: 6815, inProduction: 0, sold: 9700, owed: 5200,
  batches: [{ id: "m1", number: "RM-2601-A", item: "Active ingredient", unit: "kg", produced: false, places: [{ place: 7, quantity: 450, value: 5040, actualCost: 5040 }] }, { id: "b1", number: "TB-2601", item: "Example tablets", unit: "pack", produced: true, places: [{ place: 9, quantity: 2500, value: 1775, actualCost: 1775 }] }],
  customers: [{ partyId: "p1", name: "Example Pharmacy Group", sales: 9000, owed: 4000, invoices: [sale] }, { partyId: "p2", name: "Other Pharmacy", sales: 700, owed: 1200, invoices: [second] }] };
const profitRow = { batchId: "b1", batch: "TB-2601", item: "Example tablets", unit: "pack", quantity: 6000, sales: 9000, cost: 4260, costInBooks: 4260, profit: 4740, margin: 52.7, lost: 355 };
const profit = (agrees: boolean) => ({ from: "2026-01-01", to: "2026-02-28", currency: dollar, agrees, total: { sales: 9000, cost: 4260, costInBooks: 4250, profit: 4740, margin: 52.7, lost: 355 },
  checks: [{ role: 13, batches: 9000, withoutBatch: 7, ledger: agrees ? 9007 : 9500 }] });
const start = { id: "e11", kind: 0, number: "SAMPLE-11", name: "Example Pharmacy Group", date: "2026-01-27", amount: 9000 };
const lot = { id: "m1", kind: 1, number: "RM-2601-A", name: "Active ingredient", date: null, amount: null };
const cost = { ...batch, currency: dollar, produced: true, parts: [], places: [], madeFrom: [], usedIn: [] };
const move = { id: "v1", date: "2026-02-05", entry: link("e13", 13), source: 12, reference: "FREIGHT-1", batchId: "b1", batch: "TB-2601", item: "Example tablets", unit: "pack", place: 9, quantity: 0, value: 25, actualCost: 25, part: 5, from: "RM-2601-A" };
const entry = { id: "e13", number: 13, date: "2026-02-05", reason: "Late freight", status: 1, total: 25, createdById: "x", createdBy: "Clerk", createdAt: "2026-02-05T09:00:00Z", lines: [], stock: [move] };

interface Answers { trace?: object; recall?: object; agrees?: boolean; fails?: string }
function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: { path: string; query: Record<string, string> }[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", "");
    calls.push({ path, query: Object.fromEntries(url.searchParams) });
    if (path === "companies") return Response.json([company]);
    if (answers.fails) return Response.json({ errors: [{ code: "FinanceLedger.Trace", description: answers.fails }] }, { status: 404 });
    if (path === "trace") return page(url.searchParams.get("kind") === "1" ? [lot] : [start]);
    if (path.startsWith("trace/")) return Response.json(answers.trace ?? trace);
    if (path === "recall-value") return page([lot]);
    if (path === "recall-value/m1") return Response.json(answers.recall ?? recall);
    if (path === "batch-profit") return Response.json(profit(answers.agrees ?? true));
    if (path === "batch-profit/rows") return page([url.searchParams.get("by") === "1" ? { ...profitRow, batchId: null, batch: null } : profitRow]);
    if (path === "stock-value/batches/b1") return Response.json(cost);
    if (path.endsWith("/history")) return page([]);
    if (path === "entries/e13") return Response.json(entry);
    return new Response(null, { status: 404 });
  });
  const at = (path: string, element: React.ReactNode) => ({ path: `/finance-ledger/${path}`, element });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [at("trace", <TracePage />), at("trace/:id", <TraceDetailPage />), at("recall-value", <RecallPage />), at("recall-value/:id", <RecallDetailPage />),
    at("batch-profit", <BatchProfitPage />), at("stock-value/:id", <BatchCostPage />), at("entries/:id", <EntryDetailPage />)] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const all = Object.values(k);
const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));
const table = async (name: string) => within(await screen.findByRole("table", { name }));
const hrefs = (name: string | RegExp) => screen.queryAllByRole("link", { name }).map((item) => item.getAttribute("href"));

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, path); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const [path, key] of [["trace", k.viewTrace], ["trace/e11", k.viewTrace], ["recall-value", k.viewRecall], ["recall-value/m1", k.viewRecall], ["batch-profit", k.viewBatchProfit]] as const) {
    const address = `/finance-ledger/${path}`;
    expect(can(address, [k.viewCompanies, key])).toBe(true); expect(can(address, without(key))).toBe(false); expect(can(address, without(k.viewCompanies))).toBe(false);
  }
});

it("starts a trace from an invoice or a batch", async () => {
  const { last } = open("/trace?company=c1", [k.viewTrace]);
  expect((await screen.findByRole("link", { name: "SAMPLE-11" })).getAttribute("href")).toBe("/finance-ledger/trace/e11?company=c1"); expect(screen.getByText("$ 9,000.00")).toBeTruthy();
  expect(last("trace")?.query).toEqual({ kind: "0", page: "1", pageSize: "20" });
  await click("Batches"); expect((await screen.findByRole("link", { name: "RM-2601-A" })).getAttribute("href")).toBe("/finance-ledger/trace/m1?company=c1"); expect(last("trace")?.query.kind).toBe("1");
});

it("shows the whole chain of an invoice on one page", async () => {
  open("/trace/e11?company=c1", [k.viewTrace, k.viewEntries]);
  const sold = await table("Sold to");
  expect(sold.getByText("6,000 pack", { exact: false })).toBeTruthy(); expect(sold.getByText("$ 4,260.00")).toBeTruthy(); expect(sold.getByText(/5,000.00 settled/).textContent).toContain("Entry 17"); expect(sold.queryByText("Shared")).toBeNull();
  expect((await table("Production batches")).getByText("$ 6,390.00")).toBeTruthy(); expect((await table("Materials and goods bought")).getByText("$ 5,040.00 in TB-2601")).toBeTruthy();
  const bought = await table("Bought from"); expect(bought.getByText("$ 9,000.00")).toBeTruthy(); expect(bought.getByText("The bill does not say")).toBeTruthy();
  const entries = await table("Entries"); expect(entries.getByText("Entry by hand or reversal")).toBeTruthy(); expect(entries.getByRole("link", { name: "Entry 3" }).getAttribute("href")).toBe("/finance-ledger/entries/e3?company=c1");
  expect(screen.queryByRole("link", { name: "What a recall is worth" })).toBeNull(); cleanup();
  open("/trace/e11?company=c1", without(k.viewEntries)); await table("Entries"); expect(hrefs(/^Entry \d/)).toEqual([]);
});

it("says so when no supplier's invoice names the goods, and when a sale was reversed", async () => {
  open("/trace/e11?company=c1", [k.viewTrace], { trace: { ...trace, sales: [], bills: [{ ...bill, source: 1, owed: null }] } });
  expect(await screen.findByText(/^This sale was reversed/)).toBeTruthy(); expect(screen.getByText("No supplier's invoice in the books names these batches.")).toBeTruthy(); expect(screen.getByText("None of these goods are sold.")).toBeTruthy();
});

it("leads from a batch to its recall value only with that key", async () => {
  const own = { ...trace, id: "m1", kind: 1, number: "RM-2601-A", name: "Active ingredient" };
  open("/trace/m1?company=c1", [k.viewTrace, k.viewRecall], { trace: own }); expect((await screen.findByRole("link", { name: "What a recall is worth" })).getAttribute("href")).toBe("/finance-ledger/recall-value/m1?company=c1"); cleanup();
  open("/trace/m1?company=c1", without(k.viewRecall), { trace: own }); await screen.findByRole("heading", { name: "Batch RM-2601-A" }); expect(screen.queryByRole("link", { name: "What a recall is worth" })).toBeNull();
});

it("shows the server's reason when there is nothing to trace", async () => {
  open("/trace/x?company=c1", [k.viewTrace], { fails: "It was not found, or it is not about goods that ORYX keeps by batch." }); expect(await screen.findByText(/^It was not found, or it is not about goods/)).toBeTruthy();
});

it("chooses a batch for a recall, and values it by customer on a day", async () => {
  open("/recall-value?company=c1", [k.viewRecall]); expect((await screen.findByRole("link", { name: "RM-2601-A" })).getAttribute("href")).toBe("/finance-ledger/recall-value/m1?company=c1"); cleanup();
  const { last } = open("/recall-value/m1?company=c1&asOf=2026-02-28", [k.viewRecall]);
  const customers = await table("Customers"); expect(customers.getByRole("row", { name: /^Total/ }).textContent).toBe("Total2$ 9,700.00$ 5,200.00"); expect(last("recall-value/m1")?.query).toEqual({ asOf: "2026-02-28" });
  expect(screen.getByText("$ 6,815.00")).toBeTruthy(); const invoices = await table("Invoices"); expect(invoices.getByText("Shared")).toBeTruthy(); expect(invoices.getByText("Whole invoice 1,200.00")).toBeTruthy();
  expect((await table("Where the goods are")).getByRole("row", { name: /^TB-2601/ }).textContent).toContain("2,500 pack");
  // Without the trace key the numbers stay, the links do not.
  expect(screen.queryByRole("link", { name: "TB-2601" })).toBeNull(); cleanup();
  open("/recall-value/m1?company=c1&asOf=2026-02-28", without(k.viewEntries)); await table("Customers"); expect(hrefs("SAMPLE-11")).toEqual(["/finance-ledger/trace/e11?company=c1"]);
});

it("shows profit by batch and by product beside the ledger", async () => {
  const { last, router } = open("/batch-profit?company=c1&from=2026-01-01&to=2026-02-28", [k.viewBatchProfit]);
  expect(await screen.findByText("Agrees with the ledger.")).toBeTruthy(); expect(screen.getByText("4,250.00 in the books")).toBeTruthy(); expect(screen.getByRole("list", { name: "Ledger accounts" }).textContent).toContain("9,007.00, of which 7.00 without a batch");
  expect((await table("Profit")).getByText("4,740.00")).toBeTruthy(); expect(screen.getByText("$ 4,740.00")).toBeTruthy(); expect(screen.getByText("TB-2601")).toBeTruthy(); expect(screen.queryByRole("link", { name: "TB-2601" })).toBeNull();
  expect(last("batch-profit/rows")?.query).toEqual({ from: "2026-01-01", to: "2026-02-28", by: "0", page: "1", pageSize: "20" });
  await click("By product"); await waitFor(() => expect(last("batch-profit/rows")?.query.by).toBe("1")); await waitFor(() => expect(screen.queryByText("TB-2601")).toBeNull());
  expect(Object.fromEntries(new URLSearchParams(router.state.location.search))).toEqual({ company: "c1", from: "2026-01-01", to: "2026-02-28", view: "product" }); cleanup();
  open("/batch-profit?company=c1&from=2026-01-01&to=2026-02-28", [k.viewBatchProfit, k.viewTrace]); expect((await screen.findByRole("link", { name: "TB-2601" })).getAttribute("href")).toBe("/finance-ledger/trace/b1?company=c1");
});

it("says loudly when profit and ledger differ", async () => {
  open("/batch-profit?company=c1&from=2026-01-01&to=2026-02-28", [k.viewBatchProfit], { agrees: false }); expect((await screen.findByText(/^Does not agree with the ledger/)).className).toContain("text-destructive");
});

it("leads to the trace from a batch and from the batches of an entry, only with its key", async () => {
  open("/stock-value/b1?company=c1", [k.viewStockValue, k.viewTrace]); expect((await screen.findByRole("link", { name: "Trace this batch" })).getAttribute("href")).toBe("/finance-ledger/trace/b1?company=c1"); cleanup();
  open("/stock-value/b1?company=c1", without(k.viewTrace)); await screen.findByRole("heading", { name: "Batch TB-2601" }); expect(screen.queryByRole("link", { name: "Trace this batch" })).toBeNull(); cleanup();
  open("/entries/e13?company=c1", [k.viewEntries, k.viewTrace]); expect((await screen.findByRole("link", { name: "Trace batch TB-2601" })).getAttribute("href")).toBe("/finance-ledger/trace/b1?company=c1"); cleanup();
  open("/entries/e13?company=c1", without(k.viewTrace)); await table("Batches of this entry"); expect(screen.queryByRole("link", { name: "Trace batch TB-2601" })).toBeNull();
});

it("reads the address safely", () => {
  const books = companySchema.parse(company);
  expect(readDay(new URLSearchParams("asOf=2026-02-31"), books, new Date(2027, 5, 1))).toBe("2026-12-31"); expect(readDay(new URLSearchParams("asOf=2026-02-27"), books)).toBe("2026-02-27");
  expect(readTraceView(new URLSearchParams("view=moon")).view).toBe("invoices"); expect(readTraceView(new URLSearchParams("view=batches")).view).toBe("batches");
  expect(readProfitChoice(new URLSearchParams("view=moon&from=2026-01-01&to=2026-01-31"), books)).toEqual({ from: "2026-01-01", to: "2026-01-31", view: "batch" });
  expect(marginText(null)).toBe("–"); expect(marginText(52.74)).toBe("52.7%");
});
