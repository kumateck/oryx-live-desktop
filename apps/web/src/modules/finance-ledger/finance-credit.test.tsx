// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CollectionCustomerPage } from "./components/collection-customer-page";
import { CollectionsPage } from "./components/collections-page";
import { CreditLossesPage } from "./components/credit-losses-page";
import { CreditPage } from "./components/credit-page";
import { CreditRulePage } from "./components/credit-rule-page";
import { CustomerStatementPage } from "./components/customer-statement-page";
import { DeliveryCreditNotice } from "./components/delivery-credit-notice";
import { DisputesPage } from "./components/disputes-page";
import { OpenItemsPage } from "./components/open-items-page";
import { WriteOffsPage } from "./components/write-offs-page";
import { answers as usual, dispute, everyKey, hospital, limit, lossDraft, paged, release, run, statement, writeOff } from "./finance-credit.samples";
import { beingPosted, customerStatementSchema, isMonthEnd, lastMonthEnd, limitFormSchema, lossFormSchema, noteFormSchema, promiseLabel, ratesFormSchema, ruleRows } from "./lib/credit";
import { customerStatementBook } from "./lib/customer-statement";
import { factTypeLabel, factTypeNumber } from "./lib/facts";
import { ledgerDate, ledgerKeys as k, roleLabel, roleNumber } from "./lib/ledger";
import { setupStep } from "./lib/setup";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open a page and a dialog, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => { cleanup(); forgetSession(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

interface Call { method: string; path: string; query: string; body: Record<string, unknown> | null }
interface Given { reads?: Readonly<Record<string, object>>; refuse?: string }
const root = "/finance-ledger/";
const pages: { path: string; element: ReactElement }[] = [{ path: "credit-limits", element: <CreditPage /> }, { path: "credit-rule", element: <CreditRulePage /> }, { path: "collections", element: <CollectionsPage /> }, { path: "collections/:id", element: <CollectionCustomerPage /> }, { path: "customer-statements", element: <CustomerStatementPage /> },
  { path: "disputes", element: <DisputesPage /> }, { path: "credit-losses", element: <CreditLossesPage /> }, { path: "write-offs", element: <WriteOffsPage /> }, { path: "open-items", element: <OpenItemsPage /> }, { path: "notice", element: <DeliveryCreditNotice waybillId="b1" /> }];

function open(address: string, permissions: readonly string[] = everyKey, given: Given = {}) {
  const backend = stubBackend({ permissions: [...permissions] }); const session = backend.fetcher.getMockImplementation(); rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const base = "/api/v1/finance-ledger/"; if (!url.pathname.startsWith(base)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(base.length).replace("companies/c1/", ""); const sent = input.body ? await input.clone().text() : ""; calls.push({ method: input.method, path, query: url.search, body: sent ? JSON.parse(sent) : null });
    if (input.method !== "GET" && given.refuse) return Response.json({ errors: [{ code: "FinanceLedger.Refused", description: given.refuse }] }, { status: 409 });
    if (input.method !== "GET" && path !== "credit-losses/draft") return Response.json("done");
    const answer = given.reads?.[path] ?? usual[path]; return answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [...pages.map((page) => ({ path: root + page.path, element: page.element })), { path: "*", element: <p>Elsewhere</p> }] }], { initialEntries: [root + address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { router, writes: () => calls.filter((call) => call.method !== "GET"), reads: (path: string) => calls.filter((call) => call.method === "GET" && call.path === path) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const menu = async (row: string) => { await click(`Actions for ${row}`); return (await screen.findAllByRole("menuitem")).map((item) => item.textContent); };
const act = async (row: string, name: string) => { await click(`Actions for ${row}`); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const dialog = async () => within(await screen.findByRole("dialog"));
const pressIn = async (name: string) => { await userEvent.click((await dialog()).getByRole("button", { name })); };
const choose = async (field: RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: field })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const fill = async (field: RegExp, value: string) => { const box = await waitFor(() => { const found = screen.getByLabelText(field); if (!found.matches("input,textarea")) throw new Error("Not ready"); return found; }); await userEvent.clear(box); if (value) await userEvent.type(box, value); };
const without = (...keys: string[]) => everyKey.filter((key) => !keys.includes(key));

it("opens each page with its own key and never without it", () => {
  const can = (page: string, permissions: string[]) => { const rule = routeAccessRule(modules, root + page); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  const needs: [string, string[]][] = [["credit-limits", [k.viewCredit]], ["credit-rule", [k.viewCreditRule]], ["collections", [k.viewCollections]], ["collections/p1", [k.viewCollections]], ["customer-statements", [k.viewParties, k.viewCustomerStatement]], ["disputes", [k.viewDisputes]], ["credit-losses", [k.viewLosses]], ["write-offs", [k.viewWriteOffs]]];
  for (const [page, keys] of needs) { expect(can(page, [k.viewCompanies, ...keys]), page).toBe(true); for (const other of [k.viewCompanies, ...keys]) expect(can(page, without(other)), `${page} without ${other}`).toBe(false); }
});

it("names the new uses, facts and checks by the server's number", () => {
  expect([roleLabel(100), roleLabel(102), roleNumber("101"), factTypeLabel(140), factTypeLabel(142), factTypeNumber("141")]).toEqual(["Expected losses on customers", "Written-off debts that customers paid", 101, "Expected losses set", "Written-off debt paid after all", 141]);
  const step = (code: number) => setupStep({ code, state: 1, detail: "" }).title; expect([step(44), step(45)]).toEqual(["Credit checks", "Expected losses"]);
});

it("refuses forms that cannot be right", () => {
  const day = new Date(2026, 1, 28); const option = { value: "usd", label: "US Dollar" }; const messages = (answer: { success: boolean; error?: { issues: { message: string }[] } }) => answer.success ? [] : answer.error?.issues.map((issue) => issue.message);
  const wanted = { noLimit: false, amount: null, currency: option, fromDate: day, reason: "Why" }; expect([messages(limitFormSchema.safeParse(wanted)), messages(limitFormSchema.safeParse({ ...wanted, noLimit: true })), messages(limitFormSchema.safeParse({ ...wanted, amount: 1.005 }))]).toEqual([["Enter the limit"], [], ["Use at most 2 decimals"]]);
  const said = { promise: true, date: day, contact: "", text: "Said", nextOn: null, amount: null, currency: option, promisedOn: null }; expect([messages(noteFormSchema.safeParse(said)), messages(noteFormSchema.safeParse({ ...said, promise: false }))]).toEqual([["Enter the amount", "Choose the day"], []]);
  const rates = { fromDate: day, notDue: 1, days1To30: 0.5, days31To60: 5, days61To90: 20, over90: 50, basis: "Past" }; expect(messages(ratesFormSchema.safeParse(rates))).toEqual(["An older amount cannot have a lower rate"]);
  const row = { customer: option, amount: 1, reason: "Why" }; expect([messages(lossFormSchema.safeParse({ date: new Date(2026, 1, 27), assessed: [] })), messages(lossFormSchema.safeParse({ date: day, assessed: [row, row] }))]).toEqual([["Choose the last day of a month"], ["This customer is listed already"]]);
  expect([lastMonthEnd(new Date(2026, 2, 5)).getDate(), isMonthEnd(new Date(2028, 1, 28)), isMonthEnd(new Date(2028, 1, 29)), promiseLabel(3)]).toEqual([28, false, true, "Broken"]);
  expect([beingPosted({ ...run, status: 1 }), beingPosted({ ...run, status: 1, held: run.needed }), beingPosted({ ...run, status: 1, waitReason: "Closed" }), beingPosted(run)]).toEqual([true, false, false, false]);
});

it("shows what a customer owes against its limit and why it is on hold", async () => {
  const { reads } = open("credit-limits"); expect(await screen.findByText(hospital)).toBeTruthy();
  expect(screen.getByText("Over the limit by 52,500.75. The oldest invoice is 62 days late; 30 are allowed.")).toBeTruthy(); expect(screen.getByText(`Released until ${ledgerDate("2026-03-31")}`, { exact: false })).toBeTruthy(); expect(screen.getByText("A new one waits")).toBeTruthy();
  await userEvent.click(screen.getByRole("checkbox", { name: "Only customers on hold" })); await waitFor(() => expect(reads("credit/customers").at(-1)?.query).toContain("onHold=true"));
  // Finance has not met this customer yet, so it can only get a limit.
  expect(await menu("New Clinic")).toEqual(["Change the limit"]);
});

it("asks for a limit and for no limit", async () => {
  const { writes } = open("credit-limits"); await act("New Clinic", "Change the limit"); await fill(/^Limit/, "2500.50"); await fill(/^Reason/, "New contract"); await pressIn("Send for approval");
  await waitFor(() => expect(writes()).toHaveLength(1)); expect(writes()[0]).toMatchObject({ path: "credit/limits", body: { partyId: null, customerId: "k3", amount: 2500.5, currencyId: "usd", reason: "New contract" } });
  await act(hospital, "Change the limit"); await userEvent.click(await screen.findByRole("switch", { name: /No limit/ })); await fill(/^Reason/, "Public hospital"); await pressIn("Send for approval");
  await waitFor(() => expect(writes()).toHaveLength(2)); expect(writes()[1]?.body).toMatchObject({ partyId: "p1", customerId: null, amount: null });
});

it("decides limits as another person only", async () => {
  const { writes } = open("credit-limits?view=limits"); await act(`the limit of ${hospital}`, "Approve"); expect(await screen.findByText(`It counts from ${ledgerDate("2026-03-01")}`, { exact: false })).toBeTruthy(); await pressIn("Approve"); await waitFor(() => expect(writes()[0]?.path).toBe("credit/limits/l1/approve"));
  cleanup(); open("credit-limits?view=limits", everyKey, { reads: { "credit/limits": paged([{ ...limit, createdById: testUserId }]) } }); expect(await menu(`the limit of ${hospital}`)).toEqual(["Reject"]); expect(screen.getByText("Another person must approve it")).toBeTruthy();
});

it("lets the asker approve a release only when the company allows it, and ends one early", async () => {
  const mine = (ownMayApprove: boolean) => ({ reads: { "credit/releases": paged([{ ...release, createdById: testUserId, ownMayApprove }]) } }); const row = `the release of ${hospital}`;
  open("credit-limits?view=releases", everyKey, mine(false)); expect(await menu(row)).toEqual(["Reject"]); cleanup();
  open("credit-limits?view=releases", everyKey, mine(true)); expect(await menu(row)).toEqual(["Approve", "Reject"]); cleanup();
  const { writes } = open("credit-limits?view=releases"); await act("the release of Harbour Street Pharmacy", "End it now"); await fill(/^Reason/, "Paid"); await pressIn("End the release"); await waitFor(() => expect(writes()[0]).toMatchObject({ path: "credit/releases/r2/end", body: { reason: "Paid" } }));
});

it("keeps what was typed when the server refuses", async () => {
  open("credit-limits", everyKey, { refuse: "A release of this customer waits already." }); await act(hospital, "Release until a day"); await fill(/^Reason/, "Urgent"); await userEvent.click(await screen.findByRole("button", { name: /Last day/ })); await userEvent.click((await screen.findAllByRole("button", { name: /^Today|today/i }))[0] ?? document.body);
  await pressIn("Ask for the release"); expect(await screen.findByText("A release of this customer waits already.")).toBeTruthy(); expect(screen.getByLabelText<HTMLTextAreaElement>(/^Reason/).value).toBe("Urgent");
});

it("shows the rule in plain words and asks for a new one", async () => {
  expect(ruleRows({ fromDate: "2026-01-01", action: 2, lateDays: 1, countDelivered: false, countOrders: true, needsLimit: true, disputedOutOfHolds: true, disputedOutOfReminders: false, reason: null }).map((row) => row.value)).toEqual(["Stop, until finance releases the customer", "1 day", "Open items, approved orders", "Is on hold", "Left out", "Asked for too"]);
  const { writes } = open("credit-rule"); expect((await screen.findAllByText("Nothing")).length).toBeGreaterThan(0); await click("Change the rule"); await choose(/When goods leave/, /^Warn/); await fill(/On hold when an invoice/, "14"); await fill(/^Reason/, "Trial"); await pressIn("Send for approval");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "credit/rule", body: { action: 1, lateDays: 14, countDelivered: true, countOrders: true, needsLimit: false, disputedOutOfHolds: false, disputedOutOfReminders: true, reason: "Trial" } }));
});

it("lists who to follow up and opens one customer", async () => {
  const { router } = open("collections"); expect(await screen.findByText("Reminder 2 is due")).toBeTruthy(); expect(screen.getByText(`Promise broken, by ${ledgerDate("2026-02-06")}`)).toBeTruthy(); expect(screen.getByText("Reminder not sent yet")).toBeTruthy(); expect(screen.getByText("$ 1,281,500.75", { exact: false })).toBeTruthy();
  await userEvent.click(screen.getByRole("link", { name: hospital })); await waitFor(() => expect(router.state.location.pathname).toBe(`${root}collections/p1`)); expect(await screen.findByText("Will pay half on Friday.")).toBeTruthy(); expect(screen.getByText(/Received \$ ?120,000/)).toBeTruthy();
});

it("prepares a reminder and says that nothing was sent", async () => {
  const said = vi.spyOn(toast, "success");
  const { writes, reads } = open("collections/p1"); await click("Prepare a reminder"); await userEvent.click(await screen.findByRole("menuitem", { name: "2. Second reminder (due)" }));
  expect(await screen.findByText(/ORYX sends nothing/, { selector: "[role=dialog] *" })).toBeTruthy(); expect(reads("collections/customers/p1/reminder-draft")[0]?.query).toContain("level=2"); await fill(/^Subject/, "Open invoices"); await pressIn("Prepare the reminder");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "collections/reminders", body: { partyId: "p1", level: 2, subject: "Open invoices" } })); await waitFor(() => expect(said).toHaveBeenCalledWith("Reminder prepared. Nothing was sent."));
});

it("records a reminder as sent, prints and cancels it", async () => {
  const { writes } = open("collections?view=reminders"); const row = `the Second reminder of ${ledgerDate("2026-02-12")}`; expect(await menu(row)).toEqual(["Read and print", "Record as sent", "Cancel it"]); await userEvent.click(screen.getByRole("menuitem", { name: "Record as sent" }));
  await fill(/^How and to whom/, "By email to accounts"); await pressIn("Record as sent"); await waitFor(() => expect(writes()[0]).toMatchObject({ path: "collections/reminders/m1/sent", body: { sentHow: "By email to accounts" } }));
  await act(row, "Cancel it"); await fill(/^Reason/, "It was paid"); await pressIn("Cancel the reminder"); await waitFor(() => expect(writes()[1]).toMatchObject({ path: "collections/reminders/m1/cancel", body: { reason: "It was paid" } }));
  expect(await menu(`the Friendly reminder of ${ledgerDate("2026-01-20")}`)).toEqual(["Read and print"]);
});

it("writes down a note without a promise, and cancels an open promise", async () => {
  const { writes } = open("collections/p1"); await click("Note"); await fill(/^What was said/, "Asked for a copy"); await pressIn("Save the note"); await waitFor(() => expect(writes()[0]).toMatchObject({ path: "collections/notes", body: { partyId: "p1", text: "Asked for a copy", contact: null, nextOn: null } })); expect(writes()[0]?.body).not.toHaveProperty("amount");
  await click("Promise to pay"); await fill(/^What was said/, "Half"); await pressIn("Save the promise"); expect(await screen.findByText("Enter the amount")).toBeTruthy(); expect(writes()).toHaveLength(1); await pressIn("Cancel");
  await userEvent.click((await screen.findAllByRole("button", { name: `Actions for the note of ${ledgerDate("2026-02-03")}` }))[0] ?? document.body); await userEvent.click(await screen.findByRole("menuitem", { name: "Cancel the promise" })); await fill(/^Reason/, "New date"); await pressIn("Cancel the promise"); await waitFor(() => expect(writes()[1]?.path).toBe("collections/promises/n2/cancel"));
});

it("changes a reminder level and adds the usual ones", async () => {
  const { writes } = open("collections?view=levels"); await act("Friendly reminder", "Change"); await fill(/^Oldest invoice late/, "10"); await pressIn("Save"); await waitFor(() => expect(writes()[0]).toMatchObject({ path: "collections/reminder-levels", body: { id: "v1", version: 1, level: 1, daysLate: 10 } })); cleanup();
  const empty = open("collections?view=levels", everyKey, { reads: { "collections/reminder-levels": [] } }); await click("Add the usual three"); await pressIn("Add them"); await waitFor(() => expect(empty.writes()[0]?.path).toBe("collections/reminder-levels/usual"));
});

it("shows a statement and records it before it leaves ORYX", async () => {
  const address = `customer-statements?company=c1&party=p1&name=Hospital&from=2026-02-01&to=2026-02-28`; const print = vi.fn(); vi.stubGlobal("print", print);
  const { reads } = open(address); expect((await screen.findAllByText("Closing balance"))).toHaveLength(2); expect(reads("collections/customers/p1/statement/export")).toHaveLength(0);
  await click("Print"); expect(await screen.findByText(/Printing sends nothing/)).toBeTruthy(); expect(reads("collections/customers/p1/statement/export")).toHaveLength(1); await pressIn("Print"); expect(print).toHaveBeenCalledOnce(); cleanup();
  open(address, without(k.exportCustomerStatement)); await screen.findAllByText("Closing balance"); expect(screen.queryByRole("button", { name: "Print" })).toBeNull(); expect(screen.queryByRole("button", { name: "Excel" })).toBeNull();
});

it("puts each currency of a statement on its own sheet, and it adds up", () => {
  const book = customerStatementBook(customerStatementSchema.parse(statement), "2026-03-01T09:00:00Z"); expect(book.sheets.map((sheet) => sheet.name)).toEqual(["US Dollar ($)", "Ghanaian Cedi (GH₵)"]);
  const closing = book.sheets.map((sheet) => sheet.rows.find((row) => row.id === "closing")?.cells.slice(4)); expect(closing).toEqual([[250, 400, 850], [0, 2_500, 3_500]]);
});

it("settles a dispute, hands it over and opens one from an invoice", async () => {
  const { writes } = open("disputes"); await screen.findByText(dispute.reason); expect(screen.queryByText("INV-2025-0900")).toBeNull(); await act("the dispute on INV-2026-0007", "Settle"); await choose(/^How it ended/, "A credit is given"); await fill(/^What was agreed/, "Credit note"); await pressIn("Settle");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "disputes/d1/settle", body: { outcome: 1, outcomeText: "Credit note", version: 3 } })); await act("the dispute on INV-2026-0007", "Give to someone else"); await choose(/^Who looks after it/, "Yaw Darko"); await pressIn("Save"); await waitFor(() => expect(writes()[1]).toMatchObject({ path: "disputes/d1/assign", body: { ownerId: "o2", version: 3 } })); cleanup();
  const items = open("open-items?company=c1&view=customers&party=p1&asOf=2026-02-12"); await act("INV-2026-0007", "The customer disputes it"); await choose(/^Who looks after it/, "Efua Owusu"); await fill(/^Amount disputed/, "25000"); await fill(/^What the customer says/, "Wet"); await pressIn("Open the dispute"); await waitFor(() => expect(items.writes()[0]).toMatchObject({ path: "disputes", body: { entryLineId: "e1", amount: 25_000, ownerId: "o1" } }));
});

it("sends only the expected losses it has shown", async () => {
  const { writes } = open("credit-losses", everyKey, { reads: { "credit-losses/draft": lossDraft } }); await click("Work out a month end"); await pressIn("Work out"); expect(await screen.findByText("To set aside now")).toBeTruthy(); expect(screen.getByText("Assessed: The ministry guarantees half")).toBeTruthy();
  await click("Add a customer"); await choose(/^Customer/, hospital); await fill(/^Expected loss(?!es| by)/, "60000"); await fill(/^Reason/, "Guarantee"); await pressIn("Send for approval"); expect(await screen.findByText(/worked out again/)).toBeTruthy(); expect(writes().map((call) => call.path)).toEqual(["credit-losses/draft", "credit-losses/draft"]);
  await pressIn("Send for approval"); await waitFor(() => expect(writes().at(-1)).toMatchObject({ path: "credit-losses", body: { assessed: [{ partyId: "p1", amount: 60_000, reason: "Guarantee" }] } }));
});

it("shows what an approval of losses posts, and refuses older rates below newer ones", async () => {
  const { writes } = open("credit-losses"); expect(await screen.findByText("($ 5,000.00)", { exact: false })).toBeTruthy(); await act(`${ledgerDate("2026-01-31")}`, "Approve"); await pressIn("Approve"); await waitFor(() => expect(writes()[0]?.path).toBe("credit-losses/s1/approve")); cleanup();
  const rates = open("credit-losses?view=rates"); await click("New rates"); await fill(/^Over 90 days/, "10"); await fill(/^Where the rates/, "Past"); await pressIn("Send for approval"); expect(await screen.findByText("An older amount cannot have a lower rate")).toBeTruthy(); expect(rates.writes()).toHaveLength(0);
});

it("writes off with two people and takes back what is paid after all", async () => {
  const { writes } = open("write-offs"); await act("INV-2025-0100", "Approve"); await pressIn("Approve"); await waitFor(() => expect(writes()[0]?.path).toBe("write-offs/w1/approve"));
  await act("INV-2025-0050", "The customer pays after all"); expect((await screen.findByLabelText<HTMLInputElement>(/^Amount/)).value).toBe("3000"); await fill(/^What happened/, "Paid"); await pressIn("Send for approval"); await waitFor(() => expect(writes()[1]).toMatchObject({ path: "write-off-recoveries", body: { writeOffId: "w2", amount: 3_000 } })); cleanup();
  open("write-offs", everyKey, { reads: { "write-offs": paged([{ ...writeOff, createdById: testUserId }]) } }); expect(await menu("INV-2025-0100")).toEqual(["Reject"]);
});

it("offers no action without its key", async () => {
  open("credit-limits", without(k.createLimit)); expect(await menu(hospital)).not.toContain("Change the limit"); cleanup(); open("credit-limits", without(k.createRelease)); expect(await menu(hospital)).not.toContain("Release until a day"); cleanup();
  open("credit-rule", without(k.editCreditRule)); await screen.findByText("In use now"); expect(screen.queryByRole("button", { name: "Change the rule" })).toBeNull(); cleanup();
  open("collections/p1", without(k.createNote, k.createPromise, k.createReminder, k.viewCustomerStatement, k.viewReceivables)); await screen.findByText("Will pay half on Friday."); for (const name of ["Note", "Promise to pay", "Prepare a reminder", "Statement", "Open invoices"]) expect(screen.queryByRole("button", { name })).toBeNull(); cleanup();
  open("open-items?company=c1&view=customers&party=p1&asOf=2026-02-12", without(k.createDispute, k.createWriteOff)); const items = await menu("INV-2026-0007"); expect(items).not.toContain("The customer disputes it"); expect(items).not.toContain("Ask to write it off"); cleanup();
  open("credit-losses", without(k.createLoss)); await screen.findByText("Month end"); expect(screen.queryByRole("button", { name: "Work out a month end" })).toBeNull(); cleanup(); open("write-offs", without(k.createRecovery)); expect(await menu("INV-2025-0050")).not.toContain("The customer pays after all");
});

it("warns before a waybill leaves, and stays silent without the right or an answer", async () => {
  const path = "deliveries/0/b1/credit"; const stop = { [path]: { action: 2, detail: "The customer is on hold." } }; open("notice", everyKey, { reads: stop }); expect(await screen.findByText("Finance stops this delivery.")).toBeTruthy(); cleanup();
  open("notice", everyKey, { reads: { [path]: { action: 1, detail: "Late invoices." } } }); expect(await screen.findByText("Finance warns about this delivery.")).toBeTruthy(); cleanup();
  const hidden = open("notice", without(k.viewDeliveryCredit), { reads: stop }); await new Promise((done) => setTimeout(done, 100)); expect(hidden.reads(path)).toHaveLength(0); expect(screen.queryByRole("status")).toBeNull(); cleanup();
  const down = open("notice"); await waitFor(() => expect(down.reads(path).length).toBeGreaterThan(0)); expect(screen.queryByText(/Finance/)).toBeNull();
});
