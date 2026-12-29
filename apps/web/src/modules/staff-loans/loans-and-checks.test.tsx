// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { loanPermissions, loanStatusLabel } from "@/shared/hr/staff-loans-api";
import { notificationLabel, notificationLink } from "@/shared/notifications/notification-types";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import ChecksRoute from "../../pages/(workspace)/hr/medical-checks/page";
import LoanRoute from "../../pages/(workspace)/hr/staff-loans/[id]/page";
import LoansRoute from "../../pages/(workspace)/hr/staff-loans/page";
import MineRoute from "../../pages/(workspace)/my-loans/page";
import TypesRoute from "../../pages/(workspace)/settings/medical-check-types/page";
import RulesRoute from "../../pages/(workspace)/settings/staff-loan-rules/page";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const everyLoanKey = Object.values(loanPermissions);
const loan = { id: "l1", employeeId: "e1", employeeName: "Ama Mensah", staffNumber: "E1", department: "Tablets", kind: 0, status: 0, amount: 900, months: 3, repaid: 0, balance: 0, requestedAt: "2026-12-20T09:00:00Z",
  isMine: false, isMyEntry: false, isMyApproval: false, requestedBy: "Ama Mensah", reason: "School fees", inPayroll: 0, plan: [], repayments: [] };
const month = (value: number, state: number) => ({ month: `2026-${value}-01T00:00:00Z`, amount: 300, state });
const paid = { ...loan, status: 2, repaid: 400, balance: 500, inPayroll: 300, paidOutOn: "2026-10-01T00:00:00Z", paidOutBy: "Kojo", plan: [month(10, 2), month(11, 1), { ...month(12, 0), amount: 200 }], repayments: [{ id: "p1", amount: 100, paidOn: "2026-10-05T00:00:00Z", reference: "R1", recordedBy: "Kojo" }] };
const mine = { isEmployee: true, blocked: null, largestLoan: 9000, largestAdvance: 900, largestMonth: 990, longestMonths: 12, loans: [] };
const rules = { loanMonthsOfSalary: 3, longestMonths: 12, advancePercent: 30, monthlyPercent: 33, serviceMonths: 6 };
const kind = { id: "t1", name: "Eye test", repeatMonths: 12, reminderDays: 30, forEveryone: true, isActive: true, departments: [], isUsed: true };
const due = { employeeId: "e1", employeeName: "Ama Mensah", staffNumber: "E1", department: "Tablets", medicalCheckTypeId: "t1", checkName: "Eye test", state: 1, dueOn: "2026-11-01T00:00:00Z", lastCheckedOn: "2025-11-01T00:00:00Z", lastResult: 0, isMine: false };
const check = { ...due, id: "c1", checkedOn: "2025-11-01T00:00:00Z", result: 1, limits: "No heavy lifting", nextDueOn: "2026-11-01T00:00:00Z" };
const page = (...data: object[]) => ({ totalRecordCount: data.length, data });

function open(address: string, permissions: string[], answers: Record<string, unknown> = {}) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: { call: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url), path = url.pathname.replace("/api/v1", "");
    calls.push({ call: `${input.method} ${path}${url.search}`, body: input.method === "GET" ? "" : await input.clone().text() });
    if (input.method !== "GET") return input.method === "POST" ? Response.json("new") : new Response(null, { status: 204 });
    return path in answers ? Response.json(answers[path]) : new Response(null, { status: 404 });
  });
  const routes = [["/my-loans", <MineRoute />], ["/hr/staff-loans", <LoansRoute />], ["/hr/staff-loans/:id", <LoanRoute />], ["/hr/medical-checks", <ChecksRoute />], ["/settings/staff-loan-rules", <RulesRoute />], ["/settings/medical-check-types", <TypesRoute />]] as const;
  const router = createMemoryRouter(routes.map(([path, element]) => ({ path, element: <PageSearchProvider>{element}</PageSearchProvider> })), { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes: () => calls.filter((row) => !row.call.startsWith("GET")), reads: () => calls.filter((row) => row.call.startsWith("GET")).map((row) => row.call) };
}
const type = (scope: HTMLElement, label: RegExp, value: string) => fireEvent.change(within(scope).getByLabelText(label), { target: { value } });
const press = (scope: HTMLElement, name: string) => fireEvent.click(within(scope).getByRole("button", { name }));
const sent = (row: { body: string } | undefined): unknown => JSON.parse(row?.body ?? "null");
const steps = async () => { await openMenu("Loan actions"); return screen.getAllByRole("menuitem").map((item) => item.textContent); };

it.each([["/my-loans", "CanViewOwnLoans"], ["/hr/staff-loans", "CanViewStaffLoans"], ["/hr/staff-loans/x", "CanViewStaffLoans"], ["/settings/staff-loan-rules", "CanViewStaffLoanRules"],
  ["/hr/medical-checks", "CanViewMedicalChecks"], ["/settings/medical-check-types", "CanViewMedicalCheckTypes"]])("opens %s only with its own key", (path, key) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  const may = (permissions: string[]) => canAccess(rule.access, { state: "authenticated", permissions: new Set(permissions) });
  expect([may([key]), may(["CanViewEmployeeDetails", "CanManageCompensation", "CanViewOwnDetails"])]).toEqual([true, false]);
});

it("asks for a loan within the limits and never sends who asks", async () => {
  const { writes } = open("/my-loans", ["CanViewOwnLoans", "CanRequestOwnLoan"], { "/my-loans": mine });
  fireEvent.click(await screen.findByRole("button", { name: "Ask for a loan or advance" }));
  const dialog = await screen.findByRole("dialog");
  await within(dialog).findByLabelText(/^Amount/);
  type(dialog, /^Amount/, "3000"); type(dialog, /^Pay back over/, "3"); type(dialog, /^What it is for/, "School fees");
  press(dialog, "Send request");
  expect(await within(dialog).findByText(/This takes 1,000.00 a month. The most is 990.00/)).toBeTruthy();
  expect(writes()).toEqual([]);
  type(dialog, /^Pay back over/, "4");
  press(dialog, "Send request");
  await waitFor(() => expect(writes()).toHaveLength(1));
  expect(writes()[0]?.call).toBe("POST /my-loans");
  expect(sent(writes()[0])).toEqual({ kind: 0, amount: 3000, months: 4, reason: "School fees" });
});

it("says why nothing can be asked for and takes back a waiting request", async () => {
  const { writes } = open("/my-loans", ["CanViewOwnLoans", "CanRequestOwnLoan"], { "/my-loans": { ...mine, blocked: "You need 6 months of service first.", loans: [loan] } });
  expect(await screen.findByText("You need 6 months of service first.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Ask for a loan or advance" })).toBeNull();
  await chooseAction("Actions for loan", "Take back");
  fireEvent.click(await screen.findByRole("button", { name: "Take back request" }));
  await waitFor(() => expect(writes()[0]?.call).toBe("PUT /my-loans/l1/withdraw"));
});

it("reads each list by its stage", async () => {
  const { reads } = open("/hr/staff-loans", everyLoanKey, { "/staff-loans": page(loan) });
  expect(await screen.findByText("Ama Mensah")).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "Being paid back" }));
  await waitFor(() => expect(reads().some((call) => call.includes("stage=2"))).toBe(true));
  expect(reads()[0]).toContain("stage=0");
});

it.each([
  ["a new request", {}, ["Approve", "Reject", "Cancel"]], ["their own entry", { isMyEntry: true }, ["Reject", "Cancel"]],
  ["an approved loan", { status: 1 }, ["Record payment", "Cancel"]], ["a loan they approved", { status: 1, isMyApproval: true }, ["Cancel"]],
  ["a loan partly in a payroll", paid, ["Record a repayment", "Change the months"]], ["a loan being paid back", { ...paid, inPayroll: 0 }, ["Record a repayment", "Change the months", "Write off the rest"]],
])("offers only the next steps for %s", async (_name, change, expected) => {
  open("/hr/staff-loans/l1", everyLoanKey, { "/staff-loans/l1": { ...loan, ...change } });
  expect(await steps()).toEqual(expected);
});

it("offers nothing on the reader's own loan", async () => {
  open("/hr/staff-loans/l1", everyLoanKey, { "/staff-loans/l1": { ...paid, isMine: true } });
  expect(await screen.findByText("This is your own loan, so somebody else handles it.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Loan actions" })).toBeNull();
});

it("records a payment by month and a repayment up to what is free", async () => {
  const first = open("/hr/staff-loans/l1", everyLoanKey, { "/staff-loans/l1": { ...loan, status: 1 } });
  await chooseAction("Loan actions", "Record payment");
  let dialog = await screen.findByRole("dialog");
  await within(dialog).findByLabelText(/^Payment reference/);
  type(dialog, /^Payment reference/, "TR-1");
  press(dialog, "Record payment");
  await waitFor(() => expect(first.writes()).toHaveLength(1));
  expect(first.writes()[0]?.call).toBe("PUT /staff-loans/l1/pay-out");
  expect(sent(first.writes()[0])).toMatchObject({ firstMonth: expect.stringMatching(/^\d{4}-\d{2}-01T00:00:00Z$/), paidOn: expect.stringMatching(/T00:00:00Z$/), reference: "TR-1" });
  cleanup();
  const second = open("/hr/staff-loans/l1", everyLoanKey, { "/staff-loans/l1": paid });
  await chooseAction("Loan actions", "Record a repayment");
  dialog = await screen.findByRole("dialog");
  await within(dialog).findByLabelText(/^Amount/);
  type(dialog, /^Amount/, "200.01");
  press(dialog, "Record repayment");
  expect(await within(dialog).findByText("The most is 200.00")).toBeTruthy();
  type(dialog, /^Amount/, "200");
  press(dialog, "Record repayment");
  await waitFor(() => expect(second.writes()[0]?.call).toBe("POST /staff-loans/l1/repayments"));
});

it("saves changed rules and locks them without the key", async () => {
  const { writes } = open("/settings/staff-loan-rules", ["CanViewStaffLoanRules", "CanManageStaffLoanRules"], { "/staff-loans/rules": rules });
  fireEvent.change(await screen.findByLabelText(/^Longest time/), { target: { value: "24" } });
  fireEvent.click(screen.getByRole("button", { name: "Save loan rules" }));
  await waitFor(() => expect(sent(writes()[0])).toEqual({ ...rules, longestMonths: 24 }));
  cleanup();
  open("/settings/staff-loan-rules", ["CanViewStaffLoanRules"], { "/staff-loans/rules": rules });
  expect(await screen.findByText("You can view these rules but not change them.")).toBeTruthy();
});

it("records a check for somebody on the due list, and asks for limits when there are some", async () => {
  const { writes } = open("/hr/medical-checks", ["CanViewMedicalChecks", "CanRecordMedicalCheck"], { "/medical-checks/due": page(due), "/medical-checks/options": { people: [{ id: "e1", name: "Ama Mensah" }], types: [kind] } });
  await chooseAction("Actions for Ama Mensah, Eye test", "Record check");
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("Leave blank for 12 months after the check.")).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("combobox", { name: /^Result/ }));
  fireEvent.click(await screen.findByRole("option", { name: "Fit, with limits" }));
  await within(dialog).findByLabelText(/^What they must not do/);
  press(dialog, "Record check");
  expect(await within(dialog).findByText("Say what the person must not do")).toBeTruthy();
  type(dialog, /^What they must not do/, "No heavy lifting");
  press(dialog, "Record check");
  await waitFor(() => expect(writes()).toHaveLength(1));
  expect(sent(writes()[0])).toMatchObject({ employeeId: "e1", medicalCheckTypeId: "t1", result: 1, limits: "No heavy lifting", nextDueOn: null });
});

it("shows results, and deletes one only with the key", async () => {
  const { writes } = open("/hr/medical-checks?tab=results", ["CanViewMedicalChecks", "CanDeleteMedicalCheck"], { "/medical-checks": page(check) });
  expect(await screen.findByText("No heavy lifting")).toBeTruthy();
  await chooseAction("Actions for Ama Mensah, Eye test", "Delete");
  fireEvent.click(await screen.findByRole("button", { name: "Delete result" }));
  await waitFor(() => expect(writes()[0]?.call).toBe("DELETE /medical-checks/c1"));
});

it("adds a kind of check and keeps a used one", async () => {
  const { writes } = open("/settings/medical-check-types", ["CanViewMedicalCheckTypes", "CanCreateMedicalCheckType", "CanEditMedicalCheckType", "CanDeleteMedicalCheckType"], { "/medical-check-types": { types: [kind], departments: [{ id: "d1", name: "Tablets" }] } });
  await openMenu("Actions for Eye test");
  expect(screen.queryByRole("menuitem", { name: "Delete" })).toBeNull();
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  fireEvent.click(await screen.findByRole("button", { name: "Add check" }));
  const dialog = await screen.findByRole("dialog");
  await within(dialog).findByLabelText(/^Check/);
  type(dialog, /^Check/, "Chest X-ray"); type(dialog, /^Repeat every/, "");
  press(dialog, "Add check");
  await waitFor(() => expect(writes()).toHaveLength(1));
  expect(sent(writes()[0])).toEqual({ name: "Chest X-ray", description: null, repeatMonths: null, reminderDays: 30, forEveryone: true, isActive: true, departmentIds: [] });
});

it("names each alert, opens its page and tells a paid loan from one that is owed", () => {
  expect([40, 41, 42, 43].map((id) => notificationLink(id))).toEqual(["/hr/staff-loans", "/my-loans", "/hr/medical-checks", undefined]);
  expect([40, 41, 42, 43].every((id) => notificationLabel(id) !== notificationLabel(null))).toBe(true);
  expect([loanStatusLabel({ status: 2, balance: 5 }), loanStatusLabel({ status: 2, balance: 0 })]).toEqual(["Being paid back", "Paid back"]);
});

it("finds an employee by staff number in Enter a request", async () => {
  const people = [{ id: "e1", name: "Ama Mensah", staffNumber: "EPS001" }, { id: "e2", name: "Esi Test", staffNumber: "EPS002" }];
  open("/hr/staff-loans", ["CanViewStaffLoans", "CanCreateStaffLoan"], { "/staff-loans": page(), "/staff-loans/options": { people, rules } });
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Enter a request" }));
  await user.click(await screen.findByRole("combobox", { name: /^Employee/ }));
  await user.type(await screen.findByRole("combobox", { name: "Search Employee" }), "EPS002");
  await user.click(await screen.findByRole("option", { name: /Esi Test/ }));
  expect(screen.getByRole("combobox", { name: /^Employee/ }).textContent).toContain("EPS002");
});
