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
import { LabourCostPage } from "./components/labour-cost-page";
import { PayrollDebtsPage } from "./components/payroll-debts-page";
import { PayrollPage } from "./components/payroll-page";
import { PayrollSetupPage } from "./components/payroll-setup-page";
import { PayrollsPage } from "./components/payrolls-page";
import { StaffProvisionsPage } from "./components/staff-provisions-page";
import { ageing, cedi, change, company, dollar, everyKey, item, labour, paged, payroll, posted, provision, runs, setup, summary } from "./finance-payroll.samples";
import { factTypeLabel, factTypeNumber } from "./lib/facts";
import { companySchema, ledgerKeys as k, roleLabel, roleNumber } from "./lib/ledger";
import { debtUseOptions, dueText, fileBytes, monthDays, partsTotal, payDepartmentFormSchema, payItemFormSchema, payrollStatusLabel, readMonths, sheetFormSchema } from "./lib/payroll";
import { setupStep } from "./lib/setup";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open the page two or three times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => { cleanup(); forgetSession(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

interface Call { method: string; path: string; query: string; body: object | null; form: Record<string, string> | null }
interface Answers { reads?: Readonly<Record<string, object>>; refuse?: string; upload?: object }
const root = "/finance-ledger/";
const pages: { path: string; element: ReactElement }[] = [{ path: "payroll", element: <PayrollsPage /> }, { path: "payroll/:id", element: <PayrollPage /> }, { path: "payroll-debts", element: <PayrollDebtsPage /> }, { path: "payroll-setup", element: <PayrollSetupPage /> }, { path: "staff-provisions", element: <StaffProvisionsPage /> }, { path: "labour-cost", element: <LabourCostPage /> }];
const usual: Readonly<Record<string, object>> = { companies: [company], currencies: [cedi, dollar], "payroll/runs": paged([summary]), "payroll/runs/p1": payroll, "payroll/oryx-runs": runs, "payroll/setup": setup, "payroll/provisions": paged([provision]), "payroll/labour-cost": labour,
  "payroll/debts/ageing": ageing, "payroll/debts": paged([item]), "payroll/debts/l1/matches": [], "payroll/sheet-template": { fileName: "Payroll totals.xlsx", content: btoa("sheet") } };

function open(address: string, permissions: readonly string[] = everyKey, answers: Answers = {}) {
  const backend = stubBackend({ permissions: [...permissions] }); const session = backend.fetcher.getMockImplementation();
  // jsdom's form does not survive a real Request, so what was put in it is read here.
  const added = vi.spyOn(FormData.prototype, "append"); rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const base = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(base)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(base.length).replace("companies/c1/", ""); const type = input.headers.get("content-type") ?? "";
    const form = path === "payroll/sheets" ? Object.fromEntries(added.mock.calls.map(([name, value]) => [name, value instanceof File ? value.name : String(value)])) : null;
    calls.push({ method: input.method, path, query: url.search, body: type.includes("json") ? JSON.parse(await input.clone().text() || "null") : null, form });
    if (input.method !== "GET") {
      if (answers.refuse) return Response.json({ errors: [{ code: "FinanceLedger.Payroll", description: answers.refuse }] }, { status: 409 });
      return Response.json(path === "payroll/sheets" ? answers.upload ?? { id: "p7", errors: [] } : path === "payroll/setup/usual-items" ? 14 : "p7");
    }
    const answer = answers.reads?.[path] ?? usual[path];
    return answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [...pages.map((page) => ({ path: root + page.path, element: page.element })), { path: "*", element: <p>Elsewhere</p> }] }], { initialEntries: [root + address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { router, writes: () => calls.filter((call) => call.method !== "GET"), reads: (path: string) => calls.filter((call) => call.method === "GET" && call.path === path) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const act = async (row: string, name: string) => { await click(`Actions for ${row}`); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const dialog = async () => within(await screen.findByRole("dialog"));
const pressIn = async (name: string) => { await userEvent.click((await dialog()).getByRole("button", { name })); };
const choose = async (field: RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: field })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const fill = async (field: RegExp, value: string) => { const box = await waitFor(() => { const found = screen.getByLabelText(field); if (!found.matches("input,textarea")) throw new Error("Not ready"); return found; }); await userEvent.clear(box); if (value) await userEvent.type(box, value); };
const without = (...keys: string[]) => everyKey.filter((key) => !keys.includes(key));

it("opens each page with its own key and never without it", () => {
  const can = (page: string, permissions: string[]) => { const rule = routeAccessRule(modules, root + page); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  const needs: [string, string][] = [["payroll", k.viewPayroll], ["payroll/p1", k.viewPayroll], ["payroll-debts", k.viewPayrollDebts], ["payroll-setup", k.viewPayrollSetup], ["staff-provisions", k.viewProvisions], ["labour-cost", k.viewLabourCost]];
  for (const [page, key] of needs) { expect(can(page, [k.viewCompanies, key]), page).toBe(true); for (const other of [k.viewCompanies, key]) expect(can(page, without(other)), `${page} without ${other}`).toBe(false); }
});

it("names the new uses, facts and checks by the server's number", () => {
  expect([roleLabel(17), roleLabel(80), roleLabel(86), roleLabel(89), roleLabel(79), roleNumber("89")]).toEqual(["Exchange differences", "Net pay owed", "Loans to staff", "Staff costs", "–", 89]);
  expect([factTypeLabel(19), factTypeLabel(110), factTypeLabel(113), factTypeLabel(109), factTypeNumber("111")]).toEqual(["Lost or damaged stock", "Payroll approved", "Leave or end of service set", "Other", 111]);
  const step = (code: number) => setupStep({ code, state: 1, detail: "" }); expect([step(38).title, step(39).title, step(40).title]).toEqual(["Payroll setup", "Payroll debts", "Other"]);
});

it("reads months, states and due days as they are meant", () => {
  const books = companySchema.parse(company); const today = new Date(2026, 1, 10); const months = (query: string) => readMonths(new URLSearchParams(query), books, today);
  expect([months(""), months("from=2026-01"), months("from=2026-03&to=2026-01"), months("from=2026-13")]).toEqual([{ from: "2026-02", to: "2026-02" }, { from: "2026-01", to: "2026-01" }, { from: "2026-01", to: "2026-01" }, { from: "2026-02", to: "2026-02" }]);
  expect([monthDays({ from: "2026-01", to: "2026-02" }), monthDays({ from: "2028-02", to: "2028-02" }).to, monthDays({ from: "2026-12", to: "2026-12" }).to]).toEqual([{ from: "2026-01-01", to: "2026-02-28" }, "2028-02-29", "2026-12-31"]);
  expect([0, 1, 2, 3].map((status) => payrollStatusLabel({ status, entry: null }))).toEqual(["Awaiting approval", "Approved, not posted yet", "Rejected", "Reversed"]);
  expect([dueText({ kind: 0, dueDay: null }), dueText({ kind: 1, dueDay: 15 }), dueText({ kind: 2, dueDay: null })]).toEqual(["–", "Day 15 of the next month", "Last day of the next month"]);
  expect([debtUseOptions(1).length, debtUseOptions(2).some((option) => option.value === "86")]).toEqual([6, false]);
  expect([...fileBytes(btoa("PK"))]).toEqual([80, 75]);
});

it("checks the forms before anything is sent", () => {
  expect(partsTotal([{ percent: 33.33 }, { percent: 33.33 }, { percent: 33.34 }])).toBe(100);
  const department = (percent: number) => payDepartmentFormSchema.safeParse({ name: "Stores", department: null, isClosed: false, parts: [{ accountId: "a2", workCentre: "", percent }] }).success; expect([department(100), department(99.99)]).toEqual([true, false]);
  const tax = { code: "TAX", name: "Tax", kind: { value: "1", label: "" }, use: { value: "81", label: "" }, body: "Tax office", dueDay: 15, account: null, isClosed: false }; const good = (change: object) => payItemFormSchema.safeParse({ ...tax, ...change }).success;
  expect([good({}), good({ dueDay: null }), good({ dueDay: Number.NaN }), good({ use: null }), good({ body: " " }), good({ dueDay: 32 }), good({ code: "T AX" }), good({ use: { value: "86", label: "" }, body: "" }), good({ kind: { value: "2", label: "" }, use: { value: "86", label: "" } })]).toEqual([true, true, true, false, false, false, false, true, false]);
  const day = new Date(2026, 0, 31); const sheet = { kind: { value: "0", label: "" }, reference: "P", staffGroup: "All staff", start: day, end: day, payDate: day, currency: { value: "ghs", label: "" }, people: 12, netPay: 10.5, file: new File(["x"], "x.xlsx") }; const valid = (change: object) => sheetFormSchema.safeParse({ ...sheet, ...change }).success;
  expect([valid({}), valid({ netPay: -1 }), valid({ netPay: -1, kind: { value: "2", label: "" } }), valid({ netPay: 1.005 }), valid({ end: new Date(2026, 0, 30) }), valid({ file: null }), valid({ people: 1.5 })]).toEqual([true, false, true, false, false, false, false]);
});

it("lists payrolls as totals and offers only the ways in this person has", async () => {
  const { reads } = open("payroll"); expect(await screen.findByText("PR-2026-01")).toBeTruthy(); expect(screen.getByText("GH₵ 880,000.00")).toBeTruthy(); expect(screen.getByText("Brought in by Ada Mensah")).toBeTruthy();
  await click("Reversed"); await waitFor(() => expect(reads("payroll/runs").at(-1)?.query).toContain("status=3")); cleanup();
  open("payroll", without(k.importPayrollRun)); expect(await screen.findByRole("button", { name: "Upload totals" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Bring in ORYX payroll" })).toBeNull(); cleanup();
  open("payroll", without(k.uploadPayrollSheet)); expect(await screen.findByRole("button", { name: "Bring in ORYX payroll" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Upload totals" })).toBeNull();
});

it("brings in an ORYX run and opens it", async () => {
  const { writes, router } = open("payroll?company=c1"); await click("Bring in ORYX payroll"); await pressIn("Send for approval"); expect(await screen.findByText("Choose the payroll run")).toBeTruthy(); expect(writes()).toEqual([]);
  await choose(/Payroll run/, /February|Feb/); await fill(/Payroll number/, "PR-2026-02"); await choose(/Staff are paid in/, /Cedi/);
  await userEvent.click(screen.getByLabelText(/Day staff are paid/)); await userEvent.click((await screen.findAllByRole("gridcell")).flatMap((cell) => within(cell).queryAllByRole("button"))[14] ?? document.body);
  await pressIn("Send for approval"); await waitFor(() => expect(writes()).toHaveLength(1));
  expect(writes()[0]).toMatchObject({ path: "payroll/oryx-runs", body: { runId: "r2", reference: "PR-2026-02", currencyId: "ghs" } }); await waitFor(() => expect(router.state.location.pathname).toBe("/finance-ledger/payroll/p7"));
});

it("sends a correction as differences and shows the rows to correct", async () => {
  const wrong = { id: null, errors: [{ row: 4, column: "Pay item", problem: "This code is not a pay item." }] };
  const { writes } = open("payroll/p1?company=c1", everyKey, { reads: { "payroll/runs/p1": posted }, upload: wrong });
  await click("Upload a correction"); await fill(/Payroll number/, "PR-2026-01-C"); await fill(/People on this payroll/, "12"); await fill(/Net pay in the payroll report/, "-250.5");
  await userEvent.click(screen.getByLabelText(/Day staff are paid/)); await userEvent.click((await screen.findAllByRole("gridcell")).flatMap((cell) => within(cell).queryAllByRole("button"))[14] ?? document.body);
  await userEvent.upload(screen.getByLabelText(/Filled template/), new File(["x"], "totals.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  await pressIn("Send for approval"); expect(await screen.findByText("This code is not a pay item.")).toBeTruthy(); expect(screen.getByText(/Nothing was saved/)).toBeTruthy(); expect(screen.queryByText("totals.xlsx")).toBeNull();
  expect(writes()[0]?.form).toMatchObject({ kind: "2", correctsId: "p1", periodStart: "2026-01-01", periodEnd: "2026-01-31", currencyId: "ghs", people: "12", netPay: "-250.5", staffGroup: "All staff", file: "totals.xlsx" });
});

it("downloads the template with the key of the upload", async () => {
  const saved = vi.fn(() => "blob:sheet"); vi.stubGlobal("URL", class extends URL { static override createObjectURL = saved; static override revokeObjectURL = () => {}; });
  const { reads } = open("payroll"); await click("Upload totals"); await click("Download the template"); await waitFor(() => expect(saved).toHaveBeenCalledOnce()); expect(reads("payroll/sheet-template")).toHaveLength(1);
});

it("shows one payroll as totals and lets another person decide it", async () => {
  const { writes } = open("payroll/p1?company=c1"); expect(await screen.findByRole("heading", { name: "Payroll PR-2026-01" })).toBeTruthy();
  const owed = within(screen.getByRole("region", { name: "Who is owed" })); expect(owed.getByText("SSNIT")).toBeTruthy(); expect(owed.getByText("Loan paid back")).toBeTruthy(); expect(within(screen.getByRole("region", { name: "Where the cost goes" })).getByText("GH₵ 1,356,000.00")).toBeTruthy();
  await click("Approve"); await pressIn("Approve"); await waitFor(() => expect(writes().map((call) => call.path)).toEqual(["payroll/runs/p1/approve"])); cleanup();
  const again = open("payroll/p1?company=c1"); await click("Reject"); await userEvent.type(await screen.findByLabelText(/Reason/), "Wrong month"); await pressIn("Reject"); await waitFor(() => expect(again.writes()[0]).toMatchObject({ path: "payroll/runs/p1/reject", body: { reason: "Wrong month" } }));
});

it("offers no decision without its key, on own work, or once decided", async () => {
  open("payroll/p1?company=c1", without(k.approvePayroll)); expect(await screen.findByRole("button", { name: "Reject" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); cleanup();
  open("payroll/p1?company=c1", without(k.rejectPayroll)); expect(await screen.findByRole("button", { name: "Approve" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull(); cleanup();
  open("payroll/p1?company=c1", everyKey, { reads: { "payroll/runs/p1": { ...payroll, createdById: testUserId } } }); expect(await screen.findByText(/another person must approve it/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); cleanup();
  open("payroll/p1?company=c1", without(k.viewEntries, k.uploadPayrollSheet), { reads: { "payroll/runs/p1": { ...posted, attention: ["The ORYX payroll run was cancelled. Reverse the entry."] } } });
  expect((await screen.findByRole("alert")).textContent).toContain("Reverse the entry"); expect(screen.getByText(/Posted as entry 41/)).toBeTruthy(); expect(screen.queryByRole("link", { name: "entry 41" })).toBeNull(); for (const name of ["Approve", "Reject", "Upload a correction"]) expect(screen.queryByRole("button", { name })).toBeNull();
});

it("keeps the dialog open with the server's reason", async () => {
  open("payroll/p1?company=c1", everyKey, { refuse: "The payroll run changed since it was brought in." }); await click("Approve"); await pressIn("Approve"); expect(await screen.findByText(/run changed since/)).toBeTruthy(); expect(screen.getByRole("dialog")).toBeTruthy();
});

it("sets up pay items and departments only with the key", async () => {
  const { writes } = open("payroll-setup?company=c1"); await act("Income tax of staff", "Edit"); await fill(/Due day/, ""); await fill(/Who is owed/, "Tax office"); await pressIn("Save");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "payroll/setup/items", body: { id: "i2", version: 3, code: "INCOME-TAX", kind: 1, use: 81, body: "Tax office", dueDay: null, isClosed: false } }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull()); await click("Add the usual items"); await pressIn("Add items"); await waitFor(() => expect(writes()[1]?.path).toBe("payroll/setup/usual-items"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull()); await act("Production", "Edit"); await fill(/Percent of part 2/, "30"); await pressIn("Save"); expect(await screen.findByText("The parts must add up to 100 percent")).toBeTruthy(); expect(writes()).toHaveLength(2);
  await fill(/Percent of part 1/, "70"); await pressIn("Save"); await waitFor(() => expect(writes()[2]).toMatchObject({ path: "payroll/setup/departments", body: { id: "m1", version: 2, departmentId: "d1", parts: [{ accountId: "a1", workCentre: "Tablet line", percent: 70 }, { accountId: "a1", workCentre: "Syrup line", percent: 30 }] } })); cleanup();
  open("payroll-setup?company=c1", without(k.editPayrollSetup, k.editPayrollPrivacy)); expect(await screen.findByText("INCOME-TAX")).toBeTruthy(); expect(screen.getByText(/Not set up yet: Engineering/)).toBeTruthy();
  for (const name of ["New item", "New department", "Add the usual items", "Change", "Actions for Production"]) expect(screen.queryByRole("button", { name })).toBeNull();
});

it("changes the smallest group only through a second person", async () => {
  const { writes } = open("payroll-setup?company=c1"); await click("Change"); await fill(/Fewest people/, "2"); await fill(/Reason/, "Fewer teams"); await pressIn("Send for approval"); expect(await screen.findByText("Choose from 3 to 100 people")).toBeTruthy(); expect(writes()).toEqual([]);
  await fill(/Fewest people/, "8"); await pressIn("Send for approval"); await waitFor(() => expect(writes()[0]).toMatchObject({ path: "payroll/setup/smallest-group", body: { smallestGroup: 8, reason: "Fewer teams" } })); cleanup();
  const reads = { "payroll/setup": { ...setup, groupChanges: [change] } }; const other = open("payroll-setup?company=c1", everyKey, { reads }); await click("Approve"); await pressIn("Approve"); await waitFor(() => expect(other.writes()[0]?.path).toBe("payroll/setup/smallest-group/g1/approve")); cleanup();
  open("payroll-setup?company=c1", everyKey, { reads: { "payroll/setup": { ...setup, groupChanges: [{ ...change, createdById: testUserId }] } } }); expect(await screen.findByText("Another person must approve it.")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); expect(screen.queryByRole("button", { name: "Change" })).toBeNull(); cleanup();
  open("payroll-setup?company=c1", without(k.approvePayrollPrivacy, k.rejectPayrollPrivacy), { reads }); expect(await screen.findByText("From 5 to 8 people")).toBeTruthy(); for (const name of ["Approve", "Reject"]) expect(screen.queryByRole("button", { name })).toBeNull();
});

it("enters and decides what is owed for leave with a key for each step", async () => {
  const { writes } = open("staff-provisions?company=c1"); await click("New amount"); await choose(/^For/, "End of service"); await fill(/Owed in all on that day/, "120000"); await fill(/People it covers/, "300"); await fill(/How it was worked out/, "Two weeks for each year"); await pressIn("Send for approval");
  await waitFor(() => expect(writes()[0]).toMatchObject({ path: "payroll/provisions", body: { kind: 1, amount: 120000, people: 300, currencyId: "usd", basis: "Two weeks for each year" } })); cleanup();
  const row = "Leave on"; const name = new RegExp(`Actions for ${row}`); const other = open("staff-provisions?company=c1"); await click(name); await userEvent.click(await screen.findByRole("menuitem", { name: "Approve" })); await pressIn("Approve"); await waitFor(() => expect(other.writes()[0]?.path).toBe("payroll/provisions/v1/approve")); cleanup();
  open("staff-provisions?company=c1", without(k.createProvision, k.approveProvision)); await click(name); expect(await screen.findByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); expect(screen.queryByRole("button", { name: "New amount" })).toBeNull(); cleanup();
  open("staff-provisions?company=c1", everyKey, { reads: { "payroll/provisions": paged([{ ...provision, createdById: testUserId }]) } }); await click(name); expect(await screen.findByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull();
});

it("shows payroll debts beside the ledger and asks only the payroll addresses", async () => {
  const { reads } = open("payroll-debts?company=c1&asOf=2026-02-18"); expect(await screen.findByText(/Agrees with the ledger/)).toBeTruthy(); await userEvent.click(screen.getByRole("link", { name: "Ghana Revenue Authority" }));
  expect(await screen.findByText("Payroll PR-2026-01", { selector: ".font-medium" })).toBeTruthy(); expect(reads("payroll/debts").at(-1)?.query).toContain("partyId=tax"); await act("PR-2026-01", "See what it was matched with"); expect(await screen.findByText("Not matched with anything yet.")).toBeTruthy();
  expect([reads("payables").length, reads("payables/ageing").length, reads("receivables").length, reads("receivables/ageing").length]).toEqual([0, 0, 0, 0]); cleanup();
  const loans = open("payroll-debts?company=c1&view=loans", without(k.matchItems)); await waitFor(() => expect(loans.reads("payroll/debts/ageing").at(-1)?.query).toContain("loans=true"));
});

it("puts the labour paid beside the labour charged for whole months", async () => {
  const { reads } = open("labour-cost?company=c1&from=2026-01&to=2026-02"); const table = within(await screen.findByRole("table", { name: "Labour cost" })); expect(table.getByText("Tablet line")).toBeTruthy(); expect(table.getByText("No work centre")).toBeTruthy(); expect(screen.getByText(/the labour account holds \$ ?8,500\.00/)).toBeTruthy();
  expect(reads("payroll/labour-cost")[0]?.query).toContain("from=2026-01-01&to=2026-02-28");
});
