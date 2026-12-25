// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CostFormPage, EditClaimPage } from "./components/cost-form-page";
import { DocumentPage } from "./components/document-page";
import { ExpenseBalancesPage } from "./components/expense-balances-page";
import { ExpenseClaimsPage, MyExpensesPage, ServiceBillsPage, StaffAdvancesPage } from "./components/expense-lists";
import { ExpenseSetupPage } from "./components/expense-setup-page";
import { PettyCashPage } from "./components/petty-cash-page";
import { PrepaidCostsPage } from "./components/prepaid-page";
import { ProjectPage } from "./components/project-page";
import { ProjectsPage } from "./components/projects-page";
import { abroad, allowance, box, change, choices, company, count, detail, everyKey, expenseRead, project, rules, ruleState, waiting, warnings } from "./finance-expenses.samples";
import { costFormSchema, costRequest, costTotals, costValues, emptyCost, projectFormSchema } from "./lib/expense-forms";
import { allowanceSchema, allowancesOf, levelLabel, budgetLeft, choicesSchema, detailSchema, documentNote, documentSteps, expenseKind, projectSchema } from "./lib/expenses";
import { factTypeLabel, factTypeNumber, ruleFormSchema } from "./lib/facts";
import { accountRoles, ledgerKeys as k, roleLabel, roleNumber } from "./lib/ledger";
import { setupStep } from "./lib/setup";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open the page two or three times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => { cleanup(); forgetSession(); });

interface Call { method: string; path: string; query: string; body: object | null }
interface Answers { reads?: Readonly<Record<string, object>>; refuse?: string; failOnce?: string }
const root = "/finance-ledger/";
const pages: { path: string; element: ReactElement }[] = [
  { path: "my-expenses", element: <MyExpensesPage /> }, { path: "my-expenses/:id", element: <DocumentPage book="my-expenses" /> }, { path: "my-expenses/:id/edit", element: <EditClaimPage /> }, { path: "expense-claims", element: <ExpenseClaimsPage /> }, { path: "expense-claims/new", element: <CostFormPage kind={expenseKind.claim} /> },
  { path: "expense-claims/:id", element: <DocumentPage book="expense-claims" /> }, { path: "staff-advances", element: <StaffAdvancesPage /> }, { path: "staff-advances/:id", element: <DocumentPage book="staff-advances" /> }, { path: "petty-cash", element: <PettyCashPage /> }, { path: "petty-cash/voucher", element: <CostFormPage kind={expenseKind.voucher} /> },
  { path: "petty-cash-documents/:id", element: <DocumentPage book="petty-cash-documents" /> }, { path: "service-bills", element: <ServiceBillsPage /> }, { path: "service-bills/new", element: <CostFormPage kind={expenseKind.bill} /> }, { path: "service-bills/:id", element: <DocumentPage book="service-bills" /> }, { path: "prepaid-costs", element: <PrepaidCostsPage /> },
  { path: "projects", element: <ProjectsPage /> }, { path: "projects/:id", element: <ProjectPage /> }, { path: "expense-setup", element: <ExpenseSetupPage /> }, { path: "expense-balances", element: <ExpenseBalancesPage /> }];

function open(address: string, permissions: readonly string[] = everyKey, answers: Answers = {}) {
  const backend = stubBackend({ permissions: [...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = []; let failed = false;
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const base = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(base)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(base.length).replace("companies/c1/", ""); const json = input.headers.get("content-type")?.includes("json") ?? false;
    calls.push({ method: input.method, path, query: url.search, body: json ? JSON.parse(await input.clone().text() || "null") : null });
    if (input.method !== "GET") {
      if (answers.failOnce && !failed && path === answers.failOnce) { failed = true; return Response.json({ errors: [{ code: "FinanceLedger.Busy", description: "Try again." }] }, { status: 409 }); }
      if (answers.refuse) return Response.json({ errors: [{ code: "FinanceLedger.Expense", description: answers.refuse }] }, { status: 409 });
      return path === "expense-receipts" ? Response.json({ id: "r2", name: "taxi.pdf", contentType: "application/pdf", size: 10 }) : Response.json("d1");
    }
    if (path === "companies") return Response.json([company]);
    if (path === "currencies") return Response.json(choices.currencies);
    const answer = answers.reads?.[path] ?? expenseRead(path);
    return answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [...pages.map((page) => ({ path: root + page.path, element: page.element })), { path: "*", element: <p>Elsewhere</p> }] }], { initialEntries: [root + address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET"), reads: (path: string) => calls.filter((call) => call.method === "GET" && call.path === path) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const act = async (row: string, name: string) => { await click(`Actions for ${row}`); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const dialog = async () => within(await screen.findByRole("dialog"));
const pressIn = async (name: string) => { await userEvent.click((await dialog()).getByRole("button", { name })); };
const choose = async (field: RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: field })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const fill = async (field: RegExp, value: string) => { const box = await screen.findByLabelText(field); await userEvent.clear(box); if (value) await userEvent.type(box, value); };
const without = (...keys: string[]) => everyKey.filter((item) => !keys.includes(item));

it("opens each page with its own keys and never without them", () => {
  const can = (page: string, permissions: string[]) => { const rule = routeAccessRule(modules, root + page); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  const needs: [string, string[]][] = [["my-expenses", [k.viewOwnExpenses]], ["my-expenses/x", [k.viewOwnExpenses]], ["my-expenses/x/edit", [k.viewExpenseSetup, k.viewOwnExpenses, k.editClaim]], ["expense-claims", [k.viewClaims]], ["expense-claims/x", [k.viewClaims]], ["expense-claims/new", [k.viewExpenseSetup, k.createClaim]],
    ["staff-advances", [k.viewAdvances]], ["staff-advances/x", [k.viewAdvances]], ["staff-advance-returns/x", [k.viewAdvances]], ["petty-cash", [k.viewPettyCash]], ["petty-cash/voucher", [k.viewPettyCash, k.viewExpenseSetup, k.createVoucher]], ["petty-cash-documents/x", [k.viewPettyCash]], ["service-bills", [k.viewBills]],
    ["service-bills/new", [k.viewExpenseSetup, k.createBill]], ["service-bills/x", [k.viewBills]], ["prepaid-costs", [k.viewPrepaid]], ["prepaid-ends/x", [k.viewPrepaid]], ["projects", [k.viewProjects]], ["projects/x", [k.viewProjects]], ["project-decisions/x", [k.viewProjects]], ["expense-setup", [k.viewExpenseSetup]], ["expense-balances", [k.viewExpenseBalances]]];
  for (const [page, keys] of needs) {
    expect(can(page, [k.viewCompanies, ...keys]), page).toBe(true);
    for (const key of [k.viewCompanies, ...keys]) expect(can(page, without(key)), `${page} without ${key}`).toBe(false);
  }
});

it("names the new uses, facts and checks by the server's number", () => {
  expect([roleLabel(17), roleLabel(75), roleLabel(78), roleLabel(99), roleNumber("77")]).toEqual(["Exchange differences", "Owed to staff for expenses", "Costs paid ahead", "–", 77]);
  expect(roleLabel(79)).toBe("The account the document names"); expect(accountRoles.some((item) => item.value === "79")).toBe(false);
  expect([factTypeLabel(19), factTypeLabel(100), factTypeLabel(109), factTypeLabel(199), factTypeNumber("103")]).toEqual(["Lost or damaged stock", "Expense claim approved", "Project finished", "Other", 103]);
  const step = (code: number) => setupStep({ code, state: 0, detail: "" }).title; expect([step(36), step(37)]).toEqual(["Expenses", "Advances to staff"]);
  expect(ruleFormSchema.shape.lines.safeParse(Array.from({ length: 61 }, () => ({ side: "0", role: "75", amount: "total" }))).success).toBe(false);
});

it("offers only the steps a document allows this person", () => {
  const claim = detailSchema.parse(detail); const steps = (change: Partial<typeof claim>) => [...documentSteps({ ...claim, ...change }, "me")];
  expect(steps({ status: 0, createdById: "me" })).toEqual(["edit", "submit", "withdraw"]); expect(steps({ status: 0 })).toEqual([]);
  expect(steps({ status: 1 })).toEqual(["approve", "reject"]); expect(steps({ status: 1, createdById: "me", isOwnWork: true })).toEqual(["reject", "withdraw"]); expect(steps({ status: 2 })).toEqual([]);
  const advance = { kind: expenseKind.advance, status: 2 } as const; expect(steps(advance)).toEqual(["pay"]); expect(steps({ ...advance, isMine: true, createdById: "me" })).toEqual(["withdraw"]);
  expect(steps({ ...advance, paidOn: "2026-01-10", open: 10 })).toEqual(["return"]); expect(steps({ ...advance, paidOn: "2026-01-10", open: 0 })).toEqual([]);
  const note = (change: Partial<typeof claim>) => documentNote({ ...claim, ...change }, "2026-02-01");
  expect([note({ status: 1 }), note({ status: 2 }), note({ status: 2, settled: false }), note({ status: 2, settled: true })]).toEqual([null, "Not in the books yet", "To be paid", "Nothing owed"]);
  expect([note(advance), note({ ...advance, paidOn: "2026-01-10", open: 5, dueDate: "2026-01-31" }), note({ ...advance, paidOn: "2026-01-10", open: 5, dueDate: "2026-02-01" }), note({ ...advance, paidOn: "2026-01-10", open: 0 })]).toEqual(["To be paid out", "Late", "Open", "Accounted for"]);
  expect([budgetLeft(projectSchema.parse(project)), budgetLeft(projectSchema.parse({ ...project, budget: null }))]).toEqual([-500, null]);
});

it("turns the costs into the request the server takes", () => {
  const day = new Date(2026, 0, 12); const cedi = { value: "ghs", label: "Ghanaian Cedi" }; const line = { ...emptyCost(cedi, day), category: { value: "fuel", label: "Fuel" }, description: "Diesel", amount: 400.5, noReceiptReason: "Lost" };
  const values = costValues(null, { title: "Trip" }, line); expect(costFormSchema(expenseKind.claim).safeParse(values).success).toBe(true);
  const problems = (kind: 0 | 3 | 7, change: object) => { const result = costFormSchema(kind).safeParse({ ...values, ...change }); return result.success ? [] : result.error.issues.map((issue) => issue.path.join(".")); };
  expect(problems(0, { lines: [{ ...line, noReceiptReason: "" }] })).toEqual(["lines.0.noReceiptReason"]); expect(problems(0, { lines: [{ ...line, amount: 1.005 }] })).toEqual(["lines.0.amount"]);
  expect(problems(3, {})).toEqual(["date", "box"]); expect(problems(7, { lines: [{ ...line, months: 1 }] })).toEqual(["date", "document", "currency", "supplier", "lines.0.months"]);
  const trip = { ...line, amount: null, noReceiptReason: "", allowance: { value: "a1", label: "Kumasi" }, toDate: new Date(2026, 0, 13), days: 1.5 }; expect(problems(0, { lines: [trip] })).toEqual([]); expect(problems(0, { lines: [{ ...trip, days: 2.5 }] })).toEqual(["lines.0.days"]);
  const file = new File(["x"], "taxi.pdf"); const claim = costRequest(expenseKind.claim, { ...values, lines: [{ ...line, file }, trip] }, new Map([[file, "r2"]]), "q", 0);
  expect(claim.lines[0]).toEqual({ date: "2026-01-12", categoryId: "fuel", projectId: null, costCentreId: null, description: "Diesel", currencyId: "ghs", amount: 400.5, merchant: null, receiptNumber: null, receiptId: "r2", noReceiptReason: "Lost" });
  expect(claim.lines[1]).toEqual({ date: "2026-01-12", categoryId: "fuel", projectId: null, costCentreId: null, description: "Diesel", allowanceId: "a1", toDate: "2026-01-13", days: 1.5, amount: 0 }); expect(claim).not.toHaveProperty("boxId");
  const bill = costRequest(expenseKind.bill, { ...values, memo: { value: "s1", label: "SM-12" }, supplier: { value: "v1", label: "Shield" }, lines: [{ ...line, months: 12, firstMonth: "2026-02" }] }, new Map(), "q", 0);
  expect(bill).toMatchObject({ serviceMemoId: "s1", partyId: null }); expect(bill.lines[0]).toMatchObject({ currencyId: null, spreadMonths: 12, spreadFrom: "2026-02-01" });
  const known = choicesSchema.parse(choices); expect(costTotals(expenseKind.claim, { lines: [line, trip, { ...line, currency: { value: "usd", label: "US Dollar" }, amount: 25 }] }, known)).toEqual([{ currencyId: "ghs", amount: 580.5 }, { currencyId: "usd", amount: 25 }]);
});

it("lists one's own claims and advances and asks the server for one status", async () => {
  const page = open("my-expenses?company=c1");
  expect(await screen.findByText("EXP-0009")).toBeTruthy(); expect(screen.getByText("Late, 450 left")).toBeTruthy(); expect(screen.getAllByText(/GH₵ 640.00 \+ \$ 25.00/)).toHaveLength(1);
  await click("Awaiting approval"); await waitFor(() => expect(page.reads("my-expenses").at(-1)?.query).toContain("status=1")); expect(page.reads("expense-claims")).toHaveLength(0);
  await userEvent.click(await screen.findByText("EXP-0009")); await waitFor(() => expect(page.router.state.location.pathname).toBe(`${root}my-expenses/mine`));
});

it("shows only the buttons of the keys a person holds", async () => {
  const lists: [string, string, string | RegExp][] = [["my-expenses", k.createClaim, "New claim"], ["my-expenses", k.createAdvance, "Ask for an advance"], ["expense-claims", k.createClaim, "New claim"], ["staff-advances", k.createAdvance, "Ask for an advance"], ["service-bills", k.createBill, "New bill"], ["petty-cash", k.createBox, "New box"], ["petty-cash", k.createVoucher, "Record a payment"], ["projects", k.createProject, "New project"], ["projects/j1", k.createTreatment, "End the project"],
    ["expense-setup", k.createExpenseType, "New type"], ["expense-setup?view=allowances", k.createAllowance, "New allowance"], ["expense-setup?view=rules", k.editExpenseRules, "Send for approval"]];
  const shown = (name: string | RegExp) => screen.queryByRole("button", { name }) ?? screen.queryByRole("link", { name });
  for (const [page, key, name] of lists) {
    open(page); await waitFor(() => expect(shown(name), `${page} ${key}`).toBeTruthy()); cleanup();
    const closed = open(page, without(key)); await waitFor(() => expect(closed.calls.length).toBeGreaterThan(1)); await screen.findAllByRole(page.includes("rules") ? "form" : page === "projects/j1" ? "article" : "table"); expect(shown(name), `${page} without ${key}`).toBeNull(); cleanup();
  }
}, 90_000);

it("shows a claim with its receipts, taxed allowance and warnings, and approves it only with a reason", async () => {
  const page = open("expense-claims/d1?company=c1");
  expect(await screen.findByRole("heading", { name: "Expense claim EXP-0007" })).toBeTruthy(); const costs = within(screen.getByRole("table", { name: "Costs" }));
  expect(costs.getByRole("button", { name: "fuel.pdf" })).toBeTruthy(); expect(costs.getByText(/2 days to .*taxed through payroll/)).toBeTruthy(); expect(costs.getByText("None: The office gives none")).toBeTruthy(); expect(screen.getByText(/The same receipt was used/)).toBeTruthy();
  await click("Approve"); await pressIn("Approve"); expect(await screen.findByText("Give the reason")).toBeTruthy(); expect(page.writes()).toHaveLength(0);
  await userEvent.type((await dialog()).getByLabelText(/in spite of this/), "Seen the original"); await pressIn("Approve");
  await waitFor(() => expect(page.writes()).toHaveLength(1)); expect(page.writes()[0]).toMatchObject({ path: "expense-claims/d1/approve", body: { reason: "Seen the original", acceptedWarnings: warnings.map((item) => item.key) } });
});

it("keeps a claim with warnings from a person who may not approve exceptions", async () => {
  open("expense-claims/d1", without(k.approveException)); await click("Approve"); expect((await dialog()).getByText(/Somebody who may approve exceptions/)).toBeTruthy(); expect((await dialog()).getByRole("button", { name: "Approve" }).hasAttribute("disabled")).toBe(true); cleanup();
  open("expense-claims/d1", without(k.approveException), { reads: { "expense-claims/d1": detail } }); await click("Approve"); expect((await dialog()).getByRole("button", { name: "Approve" }).hasAttribute("disabled")).toBe(false); cleanup();
  open("expense-claims/d1", everyKey, { reads: { "expense-claims/d1": { ...detail, isOwnWork: true } } }); expect(await screen.findByText(/another person must approve it/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); cleanup();
  open("expense-claims/d1", without(k.approveClaim, k.rejectClaim)); await screen.findByRole("heading", { name: /EXP-0007/ }); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
});

it("rejects with a reason and shows why the server refuses", async () => {
  const page = open("expense-claims/d1", everyKey, { refuse: "Somebody decided it already." }); await click("Reject"); await userEvent.type((await dialog()).getByLabelText(/Reason/), "Not ours"); await pressIn("Reject");
  expect(await screen.findByText("Somebody decided it already.")).toBeTruthy(); expect(page.writes()[0]).toMatchObject({ path: "expense-claims/d1/reject", body: { reason: "Not ours" } });
});

it("sends or takes back one's own draft", async () => {
  const page = open("my-expenses/mine"); await click("Send for approval"); await pressIn("Send for approval"); await waitFor(() => expect(page.writes()[0]?.path).toBe("expense-claims/mine/submit"));
  await click("Take back"); await pressIn("Take back"); await waitFor(() => expect(page.writes()[1]?.path).toBe("expense-documents/mine/withdraw")); cleanup();
  open("my-expenses/mine", without(k.submitClaim, k.withdrawExpense, k.editClaim)); await screen.findByRole("heading", { name: /EXP-0009/ }); for (const name of ["Send for approval", "Take back"]) expect(screen.queryByRole("button", { name })).toBeNull(); expect(screen.queryByRole("link", { name: "Edit" })).toBeNull();
});

it("saves a new claim with its receipt once, even when the first answer is lost", async () => {
  const page = open("expense-claims/new?company=c1", everyKey, { failOnce: "expense-claims" }); await fill(/^What it is for/, "Taxi to the bank"); await choose(/Type of expense/, "Fuel and transport"); await fill(/^What it was/, "Taxi"); await fill(/^Amount/, "35.5");
  await click("Save draft"); expect(await screen.findByText("Add the receipt, or say why there is none")).toBeTruthy(); expect(page.writes()).toHaveLength(0);
  const chooser = document.querySelector<HTMLInputElement>('input[type="file"]'); if (!chooser) throw new Error("No file field"); await userEvent.upload(chooser, new File(["%PDF-1.7"], "taxi.pdf", { type: "application/pdf" }));
  await click("Save draft"); expect(await screen.findByText("Try again.")).toBeTruthy(); await click("Save draft"); await waitFor(() => expect(page.router.state.location.pathname).toBe(`${root}expense-claims/d1`));
  expect(page.writes().map((call) => call.path)).toEqual(["expense-receipts", "expense-claims", "expense-claims"]); const [first, second] = page.writes().slice(1).map((call) => call.body); expect(first).toEqual(second);
  expect(first).toMatchObject({ title: "Taxi to the bank", employeeId: null, advanceId: null, lines: [{ categoryId: "fuel", description: "Taxi", currencyId: "ghs", amount: 35.5, receiptId: "r2" }] });
});

it("changes a draft and keeps its receipt", async () => {
  const page = open("my-expenses/mine/edit"); expect(await screen.findByDisplayValue("Diesel for the van")).toBeTruthy(); expect(screen.getByText("fuel.pdf")).toBeTruthy(); await fill(/^What it is for/, "Depot visit"); await click("Remove cost 3"); await click("Save draft");
  await waitFor(() => expect(page.writes()).toHaveLength(1)); expect(page.writes()[0]).toMatchObject({ method: "PUT", path: "expense-claims/mine", body: { version: 3, title: "Depot visit", lines: [{ receiptId: "r1" }, { allowanceId: "a1", days: 2 }] } }); cleanup();
  open("my-expenses/mine/edit", everyKey, { reads: { "my-expenses/mine": { ...detail, id: "mine", createdById: testUserId } } }); expect(await screen.findByText("Only a draft claim can be changed.")).toBeTruthy();
});

it("tells a person without an employee record why they cannot claim", async () => {
  const reads = { "expense-choices": { ...choices, me: null } }; open("expense-claims/new", without(k.enterForOthers), { reads }); expect(await screen.findByText(/not linked to an employee record/)).toBeTruthy(); cleanup();
  const page = open("expense-claims/new", everyKey, { reads }); await choose(/Claim of/, /Kofi Boateng/); await waitFor(() => expect(page.reads("staff-advances").at(-1)?.query).toContain("employeeId=e2"));
});

it("asks for, pays and takes back an advance", async () => {
  const page = open("staff-advances"); await click("Ask for an advance"); await fill(/^What it is for/, "Trade fair"); await fill(/^Amount/, "900"); await pressIn("Send for approval");
  await waitFor(() => expect(page.writes()[0]).toMatchObject({ path: "staff-advances", body: { title: "Trade fair", amount: 900, currencyId: "ghs", employeeId: null, dueDate: null } })); cleanup();
  const paid = open("staff-advances/d3"); await click("Record payment"); await choose(/Paid from/, "Front office"); await pressIn("Record payment"); await waitFor(() => expect(paid.writes()[0]).toMatchObject({ path: "staff-advances/d3/pay", body: { boxId: "b1" } })); cleanup();
  const back = open("staff-advances/d2"); await click("Money given back"); await fill(/Amount given back/, "50"); await pressIn("Send for approval"); await waitFor(() => expect(back.writes()[0]).toMatchObject({ path: "staff-advance-returns", body: { advanceId: "d2", amount: 50, boxId: null } })); cleanup();
  open("staff-advances/d3", without(k.payAdvance)); await screen.findByRole("heading", { name: /ADV-0003/ }); expect(screen.queryByRole("button", { name: "Record payment" })).toBeNull(); cleanup();
  open("staff-advances/d2", without(k.createReturn)); await screen.findByRole("heading", { name: /ADV-0002/ }); expect(screen.queryByRole("button", { name: "Money given back" })).toBeNull();
});

it("tops up, counts, empties and changes a petty cash box, each with its own key", async () => {
  const page = open("petty-cash"); expect(await screen.findByText("GH₵ 520.00")).toBeTruthy(); expect(screen.getByText(/20.00.* not in the books yet/)).toBeTruthy();
  await act("Front office", "Top up"); expect((await dialog()).getByLabelText<HTMLInputElement>(/Amount to add/).value).toBe("500"); await pressIn("Send for approval"); await waitFor(() => expect(page.writes()[0]).toMatchObject({ path: "petty-cash-top-ups", body: { boxId: "b1", amount: 500 } }));
  await act("Front office", "Count the box"); expect((await dialog()).queryByText(/Front office should hold/)).toBeNull(); await fill(/Cash counted/, "480"); await pressIn("Save the count"); await waitFor(() => expect(page.writes()[1]).toMatchObject({ path: "petty-cash-counts", body: { boxId: "b1", amount: 480 } })); expect(page.writes()[1]?.body).not.toHaveProperty("date");
  await act("Front office", "Take cash to the bank"); await fill(/Amount to take out/, "100"); await pressIn("Send for approval"); await waitFor(() => expect(page.writes()[2]?.path).toBe("petty-cash-bankings"));
  await act("Front office", "Edit"); await fill(/Fixed amount/, "1500"); await pressIn("Save"); await waitFor(() => expect(page.writes()[3]).toMatchObject({ method: "PUT", path: "petty-cash/b1", body: { fixedAmount: 1500, keeperId: "u9", currencyId: "ghs", version: 2 } }));
  await act("Front office", "History"); expect(await screen.findByText("Paper and stamps")).toBeTruthy(); cleanup();
  open("petty-cash", without(k.createCashCount, k.createCashTransfer, k.editBox)); await click("Actions for Front office"); expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["History"]); cleanup();
  open("petty-cash", everyKey, { reads: { "petty-cash": [{ ...box, isClosed: true }] } }); await click("Actions for Front office"); expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["History", "Edit"]);
});

it("asks what explains a count that differs", async () => {
  const page = open("petty-cash-documents/d4"); expect(await screen.findByText("(GH₵ 20.00)", { exact: false }).catch(() => screen.findByText(/-.*20.00/))).toBeTruthy(); await click("Approve"); await pressIn("Approve"); expect(await screen.findByText("Give the reason")).toBeTruthy();
  await userEvent.type((await dialog()).getByLabelText(/What explains/), "Change given wrong"); await pressIn("Approve"); await waitFor(() => expect(page.writes()[0]).toMatchObject({ path: "petty-cash-counts/d4/approve", body: { reason: "Change given wrong", acceptedWarnings: [] } })); expect(page.writes()[0]?.body).not.toHaveProperty("date"); expect(count.kind).toBe(6);
});

it("shows a bill spread over months and ends a prepaid cost early", async () => {
  open("service-bills/d5"); expect(await screen.findByText(/Spread over 12 months/)).toBeTruthy(); expect(screen.getByRole("button", { name: "insurance.pdf" })).toBeTruthy(); cleanup();
  const page = open("prepaid-costs"); expect(await screen.findByText("GH₵ 11,000.00")).toBeTruthy(); await act("Fire and theft", "End early"); await fill(/Reason/, "Policy cancelled"); await pressIn("Send for approval");
  await waitFor(() => expect(page.writes()[0]).toMatchObject({ path: "prepaid-ends", body: { prepaidId: "p1", title: "Policy cancelled", accountId: null } })); expect(page.reads("expense-accounts")).toHaveLength(0); cleanup();
  open("prepaid-costs", without(k.createPrepaidEnd)); await click("Actions for Fire and theft"); expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["History"]);
});

it("makes the costs of a project an asset, and ends it", async () => {
  const page = open("projects/j1"); expect(await screen.findByText("Laboratory supplies")).toBeTruthy(); expect(screen.getByText("Budget left").nextSibling?.textContent).toBe("(GH₵ 500.00)");
  await click("Make its costs an asset"); await choose(/Asset account/, "1500 Assets being built"); await fill(/Why these costs/, "It will be sold"); await pressIn("Send for approval"); await waitFor(() => expect(page.writes()[0]).toMatchObject({ path: "project-capitalisations", body: { projectId: "j1", accountId: "x0", title: "It will be sold" } }));
  await click("End the project"); expect((await dialog()).queryByRole("combobox")).toBeNull(); await fill(/^Reason/, "Done"); await pressIn("Send for approval"); await waitFor(() => expect(page.writes()[1]).toMatchObject({ path: "project-endings", body: { projectId: "j1", accountId: null } })); cleanup();
  const capital = open("projects/j1", everyKey, { reads: { "projects/j1": { ...project, capital: 900, capitaliseFrom: "2026-01-01", capitalAccount: "1500 Assets being built", byType: [] } } }); await click("End the project"); expect(screen.queryByRole("button", { name: "Make its costs an asset" })).toBeNull(); await fill(/^Reason/, "Done"); await pressIn("Send for approval"); expect(await screen.findByText("Choose the account")).toBeTruthy(); expect(capital.writes()).toHaveLength(0);
});

it("sets the types, allowances and rules of a company", async () => {
  const page = open("expense-setup"); await act("Training", "Edit"); await fill(/^Name/, "Training and courses"); await pressIn("Save"); await waitFor(() => expect(page.writes()[0]).toMatchObject({ method: "PUT", path: "expense-categories/training", body: { name: "Training and courses", neverCapitalise: true, version: 1 } }));
  await click("Add the usual types"); await pressIn("Add them"); await waitFor(() => expect(page.writes()[1]?.path).toBe("expense-categories/usual")); await userEvent.click(screen.getByRole("tab", { name: "Travel allowances" }));
  await act("Accra", "Approve"); await pressIn("Approve"); await waitFor(() => expect(page.writes()[2]?.path).toBe("travel-allowances/a2/approve")); await click("New allowance"); await fill(/^Place/, "Tema"); await fill(/Amount for a day/, "90"); await choose(/^For/, "Senior management"); await userEvent.click((await dialog()).getByRole("switch", { name: /Taxed as pay/ })); await pressIn("Send for approval");
  await waitFor(() => expect(page.writes()[3]).toMatchObject({ path: "travel-allowances", body: { place: "Tema", level: 2, dailyAmount: 90, isTaxed: true, currencyId: "ghs" } })); cleanup();
  open("expense-setup?view=allowances", without(k.approveAllowance)); await click("Actions for Accra"); expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["Reject"]);
});

it("asks another person for new rules, with every limit in one form", async () => {
  const page = open("expense-setup?view=rules"); expect(await screen.findByLabelText<HTMLInputElement>(/Fuel and transport, one cost/)).toHaveProperty("value", "500"); expect(screen.getByLabelText<HTMLInputElement>(/Training, one cost/).placeholder).toBe("No limit"); expect(screen.getByLabelText<HTMLInputElement>(/Smallest project asset/).placeholder).toBe("No smallest amount");
  await fill(/Days to account for an advance/, "100"); await click("Send for approval"); expect(await screen.findByText("This cannot be more than the longest time")).toBeTruthy(); expect(page.writes()).toHaveLength(0);
  await fill(/Longest time to account/, "120"); await fill(/Latest day a bill is due/, "45"); await fill(/Longest trip/, "30"); await fill(/Longest time to spread/, "36"); await fill(/Smallest project asset/, "2000"); await fill(/Training, one person in a month/, "300"); await fill(/Fuel and transport, one cost/, ""); await fill(/Front office, one payment/, "150");
  await fill(/Why the rules change/, "New policy"); await userEvent.click(screen.getByRole("radio", { name: /Take the rate of the day/ })); await click("Send for approval"); await waitFor(() => expect(page.writes()).toHaveLength(1));
  expect(page.writes()[0]).toMatchObject({ method: "POST", path: "expense-settings", body: { basedOn: "s2", reason: "New policy", advanceDays: 100, longestAdvanceDays: 120, longestBillDays: 45, longestTripDays: 30, mostSpreadMonths: 36, assetFrom: 2000, advanceLimit: null, advanceRate: 1, cashDifferenceAccountId: "x3", oldestDays: 60,
    limits: [{ of: "fuel", one: null, month: 2000 }, { of: "training", one: null, month: 300 }, { of: "b1", one: 150, month: null }] } }); cleanup();
  // The limit of a box stays when the person may not see the boxes. The first rules of a company start from nothing.
  const first = open("expense-setup?view=rules", without(k.viewPettyCash), { reads: { "expense-settings": { ...ruleState, inUse: { ...change, id: "00000000-0000-0000-0000-000000000000", before: null } } } }); expect(await screen.findByText(/The usual rules, until/)).toBeTruthy(); expect(first.reads("petty-cash")).toHaveLength(0); await click("Send for approval");
  await waitFor(() => expect(first.writes()[0]).toMatchObject({ body: { basedOn: null, limits: [{ of: "b1", one: 200, month: null }, { of: "fuel", one: 500, month: 2000 }] } })); cleanup();
  open("expense-setup?view=rules", without(k.editExpenseRules)); expect((await screen.findByLabelText(/Oldest cost/)).hasAttribute("disabled")).toBe(true); expect(screen.getByText(/but not change them/)).toBeTruthy();
});

it("shows what a waiting change alters and lets another person decide it", async () => {
  const reads = { "expense-settings": { ...ruleState, waiting } }; const page = open("expense-setup?view=rules", everyKey, { reads }); const card = within(await screen.findByRole("region", { name: "Change waiting for approval" }));
  expect(card.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Most for one advance: No limit → GH₵ 5,000.00", "Fuel and transport, one cost: GH₵ 500.00 → GH₵ 650.00"]); expect(screen.queryByRole("button", { name: "Send for approval" })).toBeNull();
  await click("Approve"); await pressIn("Approve"); await waitFor(() => expect(page.writes()[0]?.path).toBe("expense-settings/s3/approve")); await click("Reject"); await userEvent.type((await dialog()).getByLabelText(/Reason/), "Too much"); await pressIn("Reject"); await waitFor(() => expect(page.writes()[1]).toMatchObject({ path: "expense-settings/s3/reject", body: { reason: "Too much" } })); cleanup();
  open("expense-setup?view=rules", everyKey, { reads: { "expense-settings": { ...ruleState, waiting: { ...waiting, createdById: testUserId } } } }); expect(await screen.findByText(/another person must approve it/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); cleanup();
  open("expense-setup?view=rules", without(k.approveExpenseRules, k.rejectExpenseRules), { reads }); await screen.findByText("A change waits for approval"); for (const name of ["Approve", "Reject"]) expect(screen.queryByRole("button", { name })).toBeNull(); cleanup();
  open("expense-setup?view=changes"); expect(await screen.findByText("Oldest cost:", { exact: false })).toBeTruthy(); expect(screen.getByText("Fuel costs more")).toBeTruthy();
});

it("takes an emptied amount as no amount", () => {
  const sent = projectFormSchema.parse({ code: "P1", name: "New line", research: null, budget: Number.NaN, spentBefore: 20 }); expect([sent.budget, sent.spentBefore]).toEqual([null, 20]);
  expect(projectFormSchema.safeParse({ code: "P1", name: "New line", research: null, budget: -1, spentBefore: null }).success).toBe(false);
});

it("offers a person the allowance of their own staff level", () => {
  const parse = (item: object) => allowanceSchema.parse(item); const all = [parse(allowance), parse({ ...allowance, id: "a3", level: 2 }), parse({ ...allowance, id: "a4", place: "Tema", level: 0 })];
  const offered = (level: number | null) => allowancesOf(all, level).map((item) => item.id); expect([offered(null), offered(0), offered(2)]).toEqual([["a1"], ["a1", "a4"], ["a3"]]); expect([levelLabel(null), levelLabel(1)]).toEqual(["Everybody", "Senior staff"]); expect(rules.basedOn).toBeNull();
});

it("shows where the documents and the ledger differ", async () => {
  open("expense-balances"); expect(await screen.findByText(/Something differs/)).toBeTruthy(); expect(screen.getByText("Petty cash")).toBeTruthy(); expect(screen.getByText("1 not posted")).toBeTruthy(); expect(screen.getByText("Differs")).toBeTruthy(); expect(abroad.order).toBe(3);
});
