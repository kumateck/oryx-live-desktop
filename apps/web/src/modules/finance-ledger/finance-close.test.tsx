// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { ClosePage } from "./components/close-page";
import { canMoveProfit, closeOverviewSchema, shownMonth, taskPage, yearName, type CloseTask } from "./lib/closing";
import { factTypeLabel, factTypeNumber } from "./lib/facts";
import { ledgerKeys as k, roleLabel, roleNumber } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open the page two or three times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 20_000 });
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
const pad = (number: number) => String(number).padStart(2, "0");
const month = (number: number, closed: number, year = 2026) => ({ id: `${year}-${number}`, number, startDate: `${year}-${pad(number)}-01`, endDate: `${year}-${pad(number)}-${new Date(year, number, 0).getDate()}`, status: number <= closed ? 2 : 0, closedBy: number <= closed ? "Ada Mensah" : null,
  closedAt: number <= closed ? "2026-02-03T09:00:00Z" : null, isNextToClose: number === closed + 1, isLastClosed: number === closed, reopeningWaits: false });
const year = (closed: number, more: object = {}, start = 2026) => ({ year: start, startDate: `${start}-01-01`, endDate: `${start}-12-31`, months: Array.from({ length: 12 }, (_, index) => month(index + 1, closed, start)), profit: 380, profitToMove: 380, moved: false, transfer: null, ...more });
const task = (key: string, name: string, state: number, more: object = {}) => ({ key, name, detail: `${name}.`, state, page: null, canSign: state === 1, seen: state === 1 ? "mark-1" : null, outdated: false, result: null, evidence: null, signedBy: null, signedAt: null, ...more });
const tasks = [task("month-over", "The month is over", 0), task("waiting-facts", "No fact waits", 2, { page: "waiting", detail: "2 facts are not posted yet." }), task("revalued", "Other currencies at the closing rate", 2, { page: "revaluation" }), task("bank-agreed", "Bank agrees with the bank statement", 1, { detail: "The ledger shows 1,000.00 in the bank." })];
const ready = [task("bank-agreed", "Bank agrees with the bank statement", 0, { canSign: true, seen: "mark-1", result: 0, evidence: "Statement 12", signedBy: "Ada Mensah", signedAt: "2026-02-03T09:00:00Z" })];
const detail = { id: "2026-1", year: 2026, number: 1, startDate: "2026-01-01", endDate: "2026-01-31", status: 0, isLastClosed: false, tasks: tasks as object[], ready: false, signedByMe: false, lateFacts: 0, closings: [] as object[], reopenings: [] as object[] };
const asked = { id: "r1", reason: "A bill was missed", status: 0, createdById: "someone", createdBy: "Ada Mensah", createdAt: "2026-02-04T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null };
const shut = { ...detail, status: 2, isLastClosed: true, tasks: ready, closings: [{ closedBy: "Kofi Boateng", closedAt: "2026-02-03T10:00:00Z" }] };
const worth = { asOf: "2026-01-31", takenBackOn: "2026-02-01", currency: dollar, needed: -10, posted: 0, toPost: -10, outstanding: true, refusal: null,
  lines: [{ accountId: "a1", number: "2000", name: "Suppliers", currency: cedi, currencyAmount: -1200, ledger: -100, rate: 10, rateDate: "2026-01-31", rateBase: dollar, rateQuote: cedi, value: -120, difference: -20 }] };

interface Call { method: string; path: string; body: object | null }
interface Answers { years?: object[]; month?: object; worth?: object; refuse?: string }
function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", "");
    const sent = input.body ? await input.clone().text() : ""; calls.push({ method: input.method, path, body: sent ? JSON.parse(sent) : null });
    if (input.method !== "GET") return answers.refuse ? Response.json({ errors: [{ code: "FinanceLedger.CloseSeen", description: answers.refuse }] }, { status: 409 }) : Response.json("done");
    if (path === "companies") return Response.json([company]);
    if (path === "close") return Response.json({ currency: dollar, years: answers.years ?? [year(0)] });
    if (path.endsWith("/revaluation")) return Response.json(answers.worth ?? worth);
    if (path.startsWith("close/")) return Response.json({ ...detail, ...answers.month, id: path.slice("close/".length) });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/close", element: <ClosePage /> }] }], { initialEntries: [`/finance-ledger/close${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET") };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const act = async (task: string, name: string) => { await click(`Actions for ${task}`); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const rates = "Other currencies at the closing rate"; const bank = "Bank agrees with the bank statement";
const table = async () => within(await screen.findByRole("table", { name: /^Tasks of/ }));
const all = Object.values(k); const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));

it("opens with its own key and never without it", () => {
  const can = (permissions: string[]) => { const rule = routeAccessRule(modules, "/finance-ledger/close"); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  expect(can([k.viewCompanies, k.viewClose])).toBe(true); expect(can(without(k.viewClose))).toBe(false); expect(can(without(k.viewCompanies))).toBe(false);
});

it("names the new uses and facts by the server's number", () => {
  expect([roleLabel(17), roleLabel(18), roleLabel(29), roleNumber("29")]).toEqual(["Exchange differences", "–", "Retained earnings", 29]);
  expect([factTypeLabel(19), factTypeLabel(24), factTypeLabel(30), factTypeNumber("30")]).toEqual(["Lost or damaged stock", "Other", "Open balances at the closing rate", 30]);
});

it("chooses the month to close next, and links a task only to a page it knows", () => {
  const read = (...years: object[]) => closeOverviewSchema.parse({ years }).years;
  expect(shownMonth(read(year(2)), null)?.number).toBe(3); expect(shownMonth(read(year(2)), "2026-1")?.number).toBe(1); expect(shownMonth(read(year(12)), null)?.number).toBe(12); expect(shownMonth(read(year(2)), "other")?.number).toBe(3);
  const [last, next] = read(year(12), year(0, {}, 2027)); if (!last || !next) throw new Error("No years");
  expect(canMoveProfit(last, [last, next])).toBe(true); expect(canMoveProfit(last, [last])).toBe(false); expect(canMoveProfit({ ...last, moved: true }, [last, next])).toBe(false);
  expect(canMoveProfit({ ...last, transfer: { id: "e", number: null, status: 0 } }, [last, next])).toBe(false); expect(canMoveProfit(next, [last, next])).toBe(false);
  expect(yearName({ startDate: "2026-07-01", endDate: "2027-06-30" })).toBe("2026/2027");
  const page = (name: string | null) => taskPage({ ...task("x", "X", 2), page: name } as CloseTask, "c1");
  expect(page("waiting")?.to).toBe("/finance-ledger/waiting?company=c1"); expect(page("made-up")).toBeNull(); expect(page(null)).toBeNull();
});

it("shows what each task found, and moves between months in the address", async () => {
  const { router } = open("?company=c1", all); const rows = await table();
  expect(screen.getByText("3 of 4 tasks left.")).toBeTruthy(); expect(rows.getByText("2 facts are not posted yet.")).toBeTruthy(); expect(rows.getAllByText("Put right first")).toHaveLength(2);
  expect((screen.getByRole("button", { name: "Close month" }) as HTMLButtonElement).disabled).toBe(true);
  await click("March 2026, open"); await waitFor(() => expect(new URLSearchParams(router.state.location.search).get("period")).toBe("2026-3"));
  await act("No fact waits", "Open facts"); await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe("/finance-ledger/waiting?company=c1"));
});

it("signs a task for the figures shown, and shows the server's reason when they changed", async () => {
  const { writes } = open("?company=c1", all, { refuse: "The figures changed while you were working. Look at them again, then sign." });
  await act(bank, "Sign"); await click("Sign");
  expect(await screen.findByText("Choose the result")).toBeTruthy(); expect(screen.getByText("Say what proves it")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await userEvent.click(screen.getByRole("combobox", { name: /Result/ })); await userEvent.click(await screen.findByRole("option", { name: "Done and right" }));
  await userEvent.type(screen.getByRole("textbox", { name: /What proves it/ }), "Statement 12"); await click("Sign");
  await waitFor(() => expect(writes()).toEqual([{ method: "POST", path: "close/2026-1/signatures", body: { task: "bank-agreed", result: 0, evidence: "Statement 12", seen: "mark-1" } }]));
  expect(await screen.findByText(/^The figures changed while you were working/)).toBeTruthy();
});

it("closes a ready month, but not for a person who signed it", async () => {
  const { writes } = open("?company=c1", all, { month: { tasks: ready, ready: true } }); await table();
  expect(screen.getByText(/Done and right: Statement 12 \(Ada Mensah/)).toBeTruthy();
  await click("Close month"); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Close month" }));
  await waitFor(() => expect(writes()).toEqual([{ method: "POST", path: "close/2026-1", body: null }])); cleanup();
  open("?company=c1", all, { month: { tasks: ready, ready: true, signedByMe: true } }); await table();
  expect((screen.getByRole("button", { name: "Close month" }) as HTMLButtonElement).disabled).toBe(true); expect(screen.getByText(/another person must close it/)).toBeTruthy();
});

it("asks to open a closed month, and lets another person decide", async () => {
  const first = open("?company=c1&period=2026-1", all, { years: [year(1)], month: { ...shut, lateFacts: 1 } }); await table();
  expect(screen.getByText(/^Closed by Kofi Boateng/).textContent).toContain("1 fact of this month came too late and waits"); expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
  await click("Open again"); await userEvent.type(await screen.findByRole("textbox", { name: "Reason" }), "A bill was missed"); await click("Send for approval");
  await waitFor(() => expect(first.writes()).toEqual([{ method: "POST", path: "close/2026-1/reopenings", body: { reason: "A bill was missed" } }])); cleanup();
  const second = open("?company=c1&period=2026-1", all, { years: [year(1)], month: { ...shut, reopenings: [asked] } }); await table();
  expect(screen.queryByRole("button", { name: "Open again" })).toBeNull(); await click("Approve"); await click("Open month");
  await waitFor(() => expect(second.writes()).toEqual([{ method: "POST", path: "close/reopenings/r1/approve", body: null }])); cleanup();
  const third = open("?company=c1&period=2026-1", all, { years: [year(1)], month: { ...shut, reopenings: [asked] } }); await table();
  await click("Reject"); const dialog = within(await screen.findByRole("dialog")); await userEvent.type(dialog.getByRole("textbox", { name: "Reason" }), "Not needed"); await userEvent.click(dialog.getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(third.writes()).toEqual([{ method: "POST", path: "close/reopenings/r1/reject", body: { reason: "Not needed" } }]));
});

it("shows open balances at the closing rate and posts what was shown", async () => {
  const { writes } = open("?company=c1", all); await act(rates, "Look at rates"); const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByText("To post: Loss of $ 10.00.")).toBeTruthy(); expect(dialog.getByText(/1 \$ = 10 GH₵/)).toBeTruthy(); expect(dialog.getByText("($ 20.00)")).toBeTruthy();
  await userEvent.click(dialog.getByRole("button", { name: "Post" }));
  await waitFor(() => expect(writes()).toHaveLength(1)); expect(writes()[0]).toMatchObject({ path: "close/2026-1/revaluation", body: { toPost: -10 } }); cleanup();
  open("?company=c1", all, { worth: { ...worth, refusal: "There is no approved rate for Ghanaian Cedi." } }); await act(rates, "Look at rates");
  expect(await screen.findByText("There is no approved rate for Ghanaian Cedi.")).toBeTruthy(); expect((screen.getByRole("button", { name: "Post" }) as HTMLButtonElement).disabled).toBe(true); cleanup();
  open("?company=c1", all, { worth: { ...worth, needed: 0, toPost: 0, outstanding: false, refusal: "There is no approved rate for Ghanaian Cedi.", lines: worth.lines.map((line) => ({ ...line, rate: null, rateDate: null, value: null, difference: null })) } }); await act(rates, "Look at rates");
  expect(await screen.findByText("No approved rate")).toBeTruthy(); expect(screen.queryByText("Everything is posted.")).toBeNull(); expect(screen.getByText("There is no approved rate for Ghanaian Cedi.")).toBeTruthy();
});

it("opens the next year and prepares the move of the profit", async () => {
  const { writes } = open("?company=c1", all, { years: [year(0, { profit: 0, profitToMove: 0, moved: true }, 2027), year(12)] }); await table();
  await click("Open next year"); await click("Open year"); await waitFor(() => expect(writes().map((call) => call.path)).toEqual(["years/2028"]));
  await click("Move profit to retained earnings"); await click("Send for approval"); await waitFor(() => expect(writes().map((call) => call.path)).toEqual(["years/2028", "years/2026/transfer"]));
});

it("offers each step only with its own key", async () => {
  const steps: [string, string | RegExp, Answers][] = [
    [k.signTask, `Actions for ${bank}`, {}], [k.closeMonth, "Close month", {}], [k.openYear, "Open next year", {}],
    [k.moveProfit, "Move profit to retained earnings", { years: [year(0, {}, 2027), year(12)] }],
    [k.askReopening, "Open again", { years: [year(1)], month: shut }], [k.approveReopening, "Approve", { years: [year(1)], month: { ...shut, reopenings: [asked] } }], [k.rejectReopening, "Reject", { years: [year(1)], month: { ...shut, reopenings: [asked] } }],
  ];
  for (const [key, name, answers] of steps) {
    open("?company=c1&period=2026-1", [k.viewClose, key], answers); await table(); expect(screen.getByRole("button", { name }), key).toBeTruthy(); cleanup();
    open("?company=c1&period=2026-1", without(key), answers); await table(); expect(screen.queryByRole("button", { name }), key).toBeNull(); cleanup();
  }
  open("?company=c1", without(k.postRevaluation)); await act(rates, "Look at rates"); await screen.findByText(/^To post/); expect(screen.queryByRole("button", { name: "Post" })).toBeNull(); cleanup();
  open("?company=c1", without(k.viewFacts)); await table(); expect(screen.queryByRole("button", { name: "Actions for No fact waits" })).toBeNull();
}, 30_000);
