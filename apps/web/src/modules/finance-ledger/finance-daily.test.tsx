// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { DailyWorkPage } from "./components/daily-work-page";
import { taskPage } from "./lib/closing";
import { canBringIn, dailyAreas, dailyStatuses, kindLabel, problemLabel } from "./lib/daily";
import { factTypeLabel, factTypeNumber } from "./lib/facts";
import { dateText, ledgerKeys as k } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const today = dateText(new Date()); const year = today.slice(0, 4);
const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: `${year}-01-01`, lastDate: `${year}-12-31`, version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: true };
const area = (number: number, more: object = {}) => ({ area: number, on: false, fromDate: null, switchedOnBy: null, usedBy: null, waiting: 0, needsPerson: 0, ...more });
const areas = [area(0, { on: true, fromDate: `${year}-01-05`, switchedOnBy: "Ama Boateng", waiting: 2, needsPerson: 1 }), area(1), area(5, { usedBy: "Another company" })];
const fact = { id: "f1", area: 5, kind: 13, sourceId: "s1", date: `${year}-01-09`, reference: "PL-7", status: 3, reason: "Some of these goods did not arrive.", addedLate: false, createdBy: "Kofi Mensah", settledBy: null, facts: [] as object[] };
const sent = { ...fact, id: "f2", kind: 11, status: 1, reason: null, addedLate: true, facts: [{ id: "e1", type: 10, status: 1, entry: { id: "n1", number: 12, status: 1 } }, { id: "e2", type: 10, status: 0, waitReason: "There is no exchange rate.", entry: null }] };
const payment = { factId: "p1", reference: "PAY-1", paidTo: "Example Chemicals Ltd", for: "SUP-1", received: false, amount: 9000, currencyId: "usd", currency: "$", paymentDate: today, recordedBy: "Kofi Mensah", recordedById: "someone" };
const banks = [{ id: "b1", name: "Main account", currencyId: "usd", currency: "$" }, { id: "b2", name: "Cedi account", currencyId: "ghs", currency: "GH₵" }];
const missing = { problem: 0, area: 0, kind: 1, sourceId: "m1", reference: "RM-A", date: today, explanation: "Quality control approved it, but the books do not know." };
const check = { id: "9d", ranAt: `${today}T02:00:00Z`, more: false, ranBy: null, compared: 14, findings: [missing, { ...missing, problem: 5, kind: null, sourceId: "m2", reference: "TB-1", explanation: "Open for 20 days." }] };
const hours = { id: "h1", productionId: "r1", batchNumber: "TB-1", product: "Example tablets", kind: 0, workCentre: "Tablet line", hours: 160, date: today, status: 0, ownMayApprove: false, createdById: "someone", createdBy: "Kofi Mensah", decidedBy: null, decisionReason: null };

interface Answers { payments?: object[]; banks?: object[]; hours?: object[]; check?: object; facts?: object[]; refuse?: string }
function open(view: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation(); rememberSession();
  const calls: { method: string; path: string; query: Record<string, string>; body: unknown }[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); const words = await input.clone().text();
    calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body: words ? JSON.parse(words) : null });
    if (input.method !== "GET") return answers.refuse ? Response.json({ errors: [{ code: "FinanceLedger.X", description: answers.refuse }] }, { status: 409 }) : Response.json("done");
    if (path === "companies") return Response.json([company]);
    if (path === "daily-work") return Response.json(areas);
    if (path === "daily-facts") return page(answers.facts ?? [fact, sent]);
    if (path === "daily-payments") return page(answers.payments ?? [payment]);
    if (path === "daily-payments/bank-accounts") return Response.json(answers.banks ?? banks);
    if (path === "daily-check") return Response.json(answers.check ?? check);
    if (path === "batch-hours") return page(answers.hours ?? [hours]);
    if (path === "batch-hours/batches") return Response.json([{ productionId: "r1", batchNumber: "TB-1", product: "Example tablets" }]);
    if (path === "batch-hours/work-centres") return Response.json([{ kind: 0, workCentre: "Tablet line", fromDate: `${year}-01-01` }, { kind: 1, workCentre: "Tablet line", fromDate: `${year}-01-01` }]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/daily-work", element: <DailyWorkPage /> }] }], { initialEntries: [`/finance-ledger/daily-work?company=c1&view=${view}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, writes: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const inDialog = async () => within(await screen.findByRole("dialog"));
const press = async (name: string | RegExp) => { await userEvent.click((await inDialog()).getByRole("button", { name })); };
const choose = async (field: RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: field })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const act = async (menu: string | RegExp, item: string) => { await click(menu); await userEvent.click(await screen.findByRole("menuitem", { name: item })); };
const closed = () => waitFor(() => { expect(screen.queryByRole("dialog")).toBeNull(); });
const everything = Object.values(k);

it("opens with either of its two keys and shows only what they allow", async () => {
  const can = (permissions: string[]) => { const rule = routeAccessRule(modules, "/finance-ledger/daily-work"); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  expect(can([k.viewCompanies, k.viewDaily])).toBe(true); expect(can([k.viewCompanies, k.viewBatchHours])).toBe(true);
  expect(can(everything.filter((key) => key !== k.viewDaily && key !== k.viewBatchHours))).toBe(false); expect(can([k.viewDaily, k.viewBatchHours])).toBe(false);
  const { calls } = open("check", [k.viewBatchHours]); expect(await screen.findByRole("table", { name: "Hours of batches" })).toBeTruthy();
  expect(screen.queryByRole("group", { name: "Show" })).toBeNull(); expect(calls.some((call) => call.path.startsWith("daily"))).toBe(false);
});

it("connects and disconnects an area", async () => {
  const page = open("areas", [k.viewDaily, k.switchDaily]);
  const table = within(await screen.findByRole("table", { name: "Areas of daily work" }));
  expect(await table.findByText(/by Ama Boateng/)).toBeTruthy(); expect(table.getByText("Another company hears about it")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Actions for Sales" })).toBeNull();
  await act("Actions for Supplier invoices", "Connect"); await press("Connect"); await closed();
  expect(page.writes()).toMatchObject([{ method: "PUT", path: "daily-work/1", body: { on: true, fromDate: today, reason: null } }]);
  await act("Actions for Materials", "Disconnect"); await userEvent.type((await inDialog()).getByLabelText("Reason"), "Trial ended"); await press("Disconnect"); await closed();
  expect(page.writes().at(-1)).toMatchObject({ path: "daily-work/0", body: { on: false, fromDate: null, reason: "Trial ended" } }); cleanup();
  open("areas", [k.viewDaily]); await screen.findByRole("table", { name: "Areas of daily work" }); await screen.findByText("Supplier invoices"); expect(screen.queryByRole("button", { name: /^Actions/ })).toBeNull();
});

it("shows what became of each record and lets a person settle it", async () => {
  const page = open("records", [k.viewDaily, k.settleDaily, k.viewEntries]);
  const table = within(await screen.findByRole("table", { name: "Daily records" }));
  expect(await table.findByText("Some of these goods did not arrive.")).toBeTruthy(); expect(table.getByText("Brought in later")).toBeTruthy(); expect(table.getByText("There is no exchange rate.")).toBeTruthy();
  expect(table.getByRole("link", { name: "Entry 12" }).getAttribute("href")).toBe("/finance-ledger/entries/n1?company=c1"); expect(page.last("daily-facts")?.query).toMatchObject({ status: "3" });
  await act("Actions for Not all delivered, PL-7", "Write off the goods"); await userEvent.type((await inDialog()).getByLabelText("Reason"), "Broken"); await press("Write off"); await closed();
  await act("Actions for Not all delivered, PL-7", "Close without an entry"); await userEvent.type((await inDialog()).getByLabelText("Reason"), "Came back"); await press("Close it"); await closed();
  await act("Actions for Not all delivered, PL-7", "Read again"); await press("Read again"); await closed();
  expect(page.writes().map((call) => call.body)).toEqual([{ settlement: 2, reason: "Broken" }, { settlement: 1, reason: "Came back" }, { settlement: 0, reason: null }]);
  await choose(/^Status/, "All records"); await choose(/^Daily work/, "Sales"); await waitFor(() => { expect(page.last("daily-facts")?.query.area).toBe("5"); }); expect(page.last("daily-facts")?.query.status).toBeUndefined();
});

it("confirms a payment with the bank account it moved on", { timeout: 15_000 }, async () => {
  const page = open("payments", [k.viewDaily, k.confirmPayment], { payments: [payment, { ...payment, factId: "p2", reference: "PAY-2", recordedById: testUserId }] });
  expect(await screen.findByText("Another person must confirm it")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Actions for payment PAY-2" })).toBeNull();
  await act("Actions for payment PAY-1", "Confirm"); await press("Confirm"); expect(await screen.findByText("Choose the bank account")).toBeTruthy(); expect(page.writes()).toEqual([]);
  await choose(/From bank account/, /Cedi account/); await screen.findByRole("spinbutton", { name: /What moved on the account/ }); await press("Confirm"); expect(await screen.findByText("Enter what moved on the account")).toBeTruthy();
  await userEvent.type(screen.getByRole("spinbutton", { name: /What moved on the account/ }), "112500"); await press("Confirm"); await closed();
  expect(page.writes()).toMatchObject([{ path: "daily-payments/p1/confirm", body: { paidOn: today, bankAccountId: "b2", bankAmount: 112500 } }]); cleanup();
  // Without a bank account in the books, only the day is asked. What the server refuses is shown.
  const other = open("payments", [k.viewDaily, k.confirmPayment], { banks: [], refuse: "A payment run already pays this document." }); await act("Actions for payment PAY-1", "Confirm"); expect((await inDialog()).queryByRole("combobox", { name: /bank account/ })).toBeNull();
  await press("Confirm"); expect(await screen.findByText("A payment run already pays this document.")).toBeTruthy(); expect(other.writes()).toMatchObject([{ body: { bankAccountId: null, bankAmount: null } }]); cleanup();
  open("payments", [k.viewDaily]); await screen.findByText("Example Chemicals Ltd"); expect(screen.queryByRole("button", { name: /^Actions/ })).toBeNull();
});

it("shows what the nightly check found and brings a record in", async () => {
  const page = open("check", [k.viewDaily, k.runDailyCheck, k.recordMissing]);
  expect(await screen.findByText(/^Compared 14 records on .*by ORYX at night\.$/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Actions for Batch, TB-1" })).toBeNull();
  await act("Actions for Quality decision, RM-A", "Bring into the books"); await press("Bring in"); await closed(); await click("Compare now");
  await waitFor(() => { expect(page.writes()).toMatchObject([{ path: "daily-check/record", body: { kind: 1, sourceId: "m1" } }, { path: "daily-check" }]); }); cleanup();
  open("check", [k.viewDaily], { check: { id: "00000000-0000-0000-0000-000000000000", ranAt: "0001-01-01T00:00:00", more: false, ranBy: null, compared: 0, findings: [] } });
  expect(await screen.findByText(/^Not compared yet/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Compare now" })).toBeNull();
});

it("enters hours of a batch and lets another person decide", async () => {
  const page = open("hours", [k.viewBatchHours, k.createBatchHours, k.approveBatchHours, k.rejectBatchHours], { hours: [hours, { ...hours, id: "h2", batchNumber: "TB-2", createdById: testUserId }] });
  expect(await screen.findByText("Another person must approve them")).toBeTruthy();
  await click("Enter hours"); await choose(/^Production batch/, /TB-1/); await choose(/^Work centre/, "Tablet line, overhead"); await userEvent.type((await inDialog()).getByRole("spinbutton", { name: /^Hours/ }), "110"); await press("Send for approval"); await closed();
  expect(page.writes()).toMatchObject([{ path: "batch-hours", body: { productionId: "r1", kind: 1, workCentre: "Tablet line", hours: 110, date: today } }]);
  await act("Actions for 160 hours of Tablet line for TB-1", "Approve"); await press("Approve"); await closed(); expect(page.writes().at(-1)?.path).toBe("batch-hours/h1/approve");
  await act("Actions for 160 hours of Tablet line for TB-2", "Reject"); await userEvent.type((await inDialog()).getByLabelText("Reason"), "Twice"); await press("Reject"); await closed(); expect(page.writes().at(-1)).toMatchObject({ path: "batch-hours/h2/reject", body: { reason: "Twice" } });
});

it("names every number of the server and leads the month close here", () => {
  expect(dailyAreas).toHaveLength(7); expect(dailyStatuses).toHaveLength(6); expect([kindLabel(0), kindLabel(18), kindLabel(19), kindLabel(null)]).toEqual(["Material received", "Payment approved", "Other", "Batch"]); expect([problemLabel(0), problemLabel(5)]).toEqual(["Not in the books", "Batch left open"]);
  expect(canBringIn({ ...missing, problem: 1 })).toBe(false); expect([20, 21, 22, 23].map(factTypeLabel)).toEqual(["Material found", "Customer credited", "Customer credit cancelled", "Purchase cost taken back"]); expect(factTypeNumber("23")).toBe(23);
  const task = { key: "daily-records", name: "", detail: "", state: 0, page: "daily-work", canSign: false, signerId: null, seen: null, outdated: false, result: null, evidence: null, signedBy: null, signedAt: null };
  expect(taskPage(task, "c1")).toMatchObject({ to: "/finance-ledger/daily-work?company=c1", label: "Open daily work" });
});
