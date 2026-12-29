// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { rulesFormSchema, rulesPayload, rulesValues } from "@/modules/leave-rules/rules-schema";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { LeaveGrant, leaveYearLabel, type LeaveRules } from "@/shared/leave/leave-balance-api";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import BalancesRoute from "../../pages/(workspace)/hr/leave-balances/page";
import StatementRoute from "../../pages/(workspace)/hr/leave-balances/[id]/page";
import OpeningRoute from "../../pages/(workspace)/hr/leave-balances/opening/page";
import MyLeaveRoute from "../../pages/(workspace)/my-leave/page";
import RulesRoute from "../../pages/(workspace)/settings/leave-rules/page";
import { openingPayload, readOpeningRows } from "./lib/opening";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const view = "CanViewLeaveBalances";
const balance = { employeeId: "ama", employeeName: "Ama Mensah", staffNumber: "E1", department: "Production", designation: "Operator", year: 2027, daysPerYear: 20, allowed: 22, used: 5, waiting: 2, closed: 0, balance: 15.5, confirmed: false };
const statement = { balance, yearStart: "2027-01-01T00:00:00Z", yearEnd: "2027-12-31T00:00:00Z", carriedLeft: 0, carriedUntil: null, years: [2027], entitlementId: null,
  lines: [{ id: "line-1", recordedAt: "2027-01-01T00:00:00Z", date: "2027-01-01T00:00:00Z", kind: 1, days: 20, balance: 20, note: "Leave for 2027", leaveRequestId: null, recordedBy: null }] };
const rules: LeaveRules = { saved: false, grant: LeaveGrant.FullYear, yearStartMonth: 1, minimumDays: 15, carryOverDays: null, carryOverMonths: null, yearStartFixed: false, grades: [] };

function open(address: string, permissions: string[], linked = true) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const writes: { call: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") {
      writes.push({ call: `${input.method} ${path}`, body: await input.clone().text() });
      return path.endsWith("/opening") ? Response.json(2) : new Response(null, { status: 204 });
    }
    if (path === "/api/v1/leave-balance") return Response.json({ data: [balance], pageIndex: 1, totalRecordCount: 1 });
    if (path === "/api/v1/leave-balance/ama") return Response.json(statement);
    if (path === "/api/v1/leave-rules") return Response.json(rules);
    if (path === "/api/v1/my-leave") return Response.json(linked ? { isEmployee: true, statement, requests: [{ id: "r1", leaveType: "Annual", category: 0, startDate: "2027-03-01T00:00:00Z", endDate: "2027-03-05T00:00:00Z", status: 0, days: 5 }] } : { isEmployee: false, statement: null, requests: [] });
    if (path === "/api/v1/department") return Response.json({
      data: new URL(input.url).searchParams.get("searchQuery") === "prod" ? [{ id: "prod", name: "Production" }] : [],
    });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/hr/leave-balances", element: <BalancesRoute /> }, { path: "/hr/leave-balances/opening", element: <OpeningRoute /> }, { path: "/hr/leave-balances/:id", element: <StatementRoute /> },
    { path: "/my-leave", element: <MyLeaveRoute /> }, { path: "/settings/leave-rules", element: <RulesRoute /> }].map((route) => ({ ...route, element: <PageSearchProvider>{route.element}</PageSearchProvider> })), { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}

it.each([
  ["/hr/leave-balances", [view]], ["/hr/leave-balances/ama", [view]], ["/hr/leave-balances/opening", [view, "CanSetOpeningLeaveBalances"]],
  ["/settings/leave-rules", ["CanViewLeaveRules"]], ["/my-leave", ["CanViewOwnLeave"]],
])("opens %s only with its own keys", (path, keys) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  const may = (permissions: string[]) => canAccess(rule.access, { state: "authenticated", permissions: new Set(permissions) });
  expect(may(keys)).toBe(true);
  expect(may(["CanViewLeaveRequests", "CanViewLeaveType", "CanEditLeaveEntitlement"])).toBe(false);
  if (keys.length > 1) expect(may([view])).toBe(false);
});

it("reads the staff number and days copied from a spreadsheet and says what is wrong", () => {
  const good = readOpeningRows("Staff number\tDays left\nE1\t12.5\n\nE2\t-2\n");
  expect(openingPayload(good)).toEqual([{ staffNumber: "E1", days: 12.5 }, { staffNumber: "E2", days: -2 }]);
  const bad = readOpeningRows("E1,4\ne1,5\n,6\nE3,ten\nE4,400\nE5,1.234\nE6\t12,5");
  expect(bad.map((row) => Boolean(row.problem))).toEqual([false, true, true, true, true, true, true]);
  expect(openingPayload(bad)).toBeNull();
  expect(openingPayload([])).toBeNull();
});

it("keeps empty carry-over limits empty and sends only the grades with their own rules", () => {
  const values = rulesValues({ ...rules, carryOverDays: 5, grades: [{ level: 1, daysPerYear: 28, carryOverDays: 10, carryOverMonths: null }] });
  expect(rulesFormSchema.safeParse(values).success).toBe(true);
  expect(values.grades[0]).toMatchObject({ own: false, carryOverDays: 5 });
  expect(rulesPayload(values, rules)).toMatchObject({ carryOverDays: 5, carryOverMonths: null, grades: [{ level: 1, daysPerYear: 28, carryOverDays: 10, carryOverMonths: null }] });
  expect(rulesFormSchema.safeParse({ ...values, minimumDays: 14 }).success).toBe(false);
  expect(rulesFormSchema.safeParse({ ...values, carryOverDays: -1 }).success).toBe(false);
});

it("names a leave year that does not start in January by both years", () => {
  expect([leaveYearLabel(2027, "2027-01-01T00:00:00Z"), leaveYearLabel(2099, "2099-04-01T00:00:00Z")]).toEqual(["2027", "2099/00"]);
});

it("lists balances, marks those not confirmed and offers starting balances only with the key", async () => {
  open("/hr/leave-balances", [view]);
  expect(await screen.findByText("Not confirmed")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Enter starting balances" })).toBeNull();
  cleanup(); forgetSession();
  open("/hr/leave-balances", [view, "CanSetOpeningLeaveBalances", "CanViewLeaveRules"]);
  expect(await screen.findByRole("link", { name: "Enter starting balances" })).toBeTruthy();
  expect(await screen.findByText(/No leave days are given yet/)).toBeTruthy();
});

it("explains a balance to a viewer and lets only the right keys change it", async () => {
  open("/hr/leave-balances/ama", [view]);
  expect(await screen.findByText("Leave for 2027")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Change leave" })).toBeNull();
  cleanup(); forgetSession();
  const writes = open("/hr/leave-balances/ama", [view, "CanAdjustLeaveBalance"]);
  await openMenu("Change leave");
  expect(screen.queryByRole("menuitem", { name: "Set days a year" })).toBeNull();
  fireEvent.click(screen.getByRole("menuitem", { name: "Add or remove days" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(await within(dialog).findByRole("spinbutton"), { target: { value: "-1.5" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Save change" }));
  expect(await within(dialog).findByText("Say why the balance changes")).toBeTruthy();
  expect(writes).toHaveLength(0);
  fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Taken before Oryx" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Save change" }));
  await waitFor(() => expect(writes).toEqual([{ call: "POST /api/v1/leave-balance/ama/adjustment", body: JSON.stringify({ days: -1.5, reason: "Taken before Oryx" }) }]));
});

it("sets one person's days a year for the leave year shown", async () => {
  const writes = open("/hr/leave-balances/ama", [view, "CanCreateLeaveEntitlement"]);
  await chooseAction("Change leave", "Set days a year");
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(await within(dialog).findByRole("spinbutton"), { target: { value: "25" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Save days" }));
  await waitFor(() => expect(writes).toEqual([{ call: "POST /api/v1/leave-entitlement", body: JSON.stringify({ employeeId: "ama", year: 2027, daysAllowed: 25 }) }]));
});

it("saves starting balances after asking, and only when every line is right", async () => {
  const writes = open("/hr/leave-balances/opening", [view, "CanSetOpeningLeaveBalances"]);
  // The page is drawn again once the session is known, so the list is pasted into the box shown after that.
  await waitFor(() => {
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "E1\t12\nE2\tmany" } });
    expect(screen.getByText("1 of 2 lines need correcting.")).toBeTruthy();
  });
  expect(screen.getByRole("button", { name: "Save balances" }).hasAttribute("disabled")).toBe(true);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "E1\t12\nE2\t3.5" } });
  await waitFor(() => expect(screen.getByRole("button", { name: "Save balances" }).hasAttribute("disabled")).toBe(false));
  await userEvent.click(screen.getByRole("button", { name: "Save balances" }));
  expect(writes).toHaveLength(0);
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Save balances" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/leave-balance/opening", body: JSON.stringify({ balances: [{ staffNumber: "E1", days: 12 }, { staffNumber: "E2", days: 3.5 }] }) }]));
});

it("shows the leave rules read-only without the manage key and saves them after asking with it", async () => {
  open("/settings/leave-rules", ["CanViewLeaveRules"]);
  expect(await screen.findByText("You can view the leave rules but not change them.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save leave rules" })).toBeNull();
  cleanup(); forgetSession();
  const writes = open("/settings/leave-rules", ["CanViewLeaveRules", "CanManageLeaveRules"]);
  fireEvent.change(await screen.findByRole("spinbutton", { name: /Most unused days/ }), { target: { value: "5" } });
  await userEvent.click(screen.getByRole("button", { name: "Save leave rules" }));
  const dialog = await screen.findByRole("dialog");
  expect(writes).toHaveLength(0);
  await userEvent.click(within(dialog).getByRole("button", { name: "Save and give days" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/leave-rules"));
  expect(JSON.parse(writes[0]?.body ?? "{}")).toMatchObject({ grant: 0, yearStartMonth: 1, minimumDays: 15, carryOverDays: 5, carryOverMonths: null, grades: [] });
});

it("shows people their own leave, and says so when the login is not linked to an employee", async () => {
  open("/my-leave", ["CanViewOwnLeave"]);
  expect(await screen.findByText("15.5")).toBeTruthy();
  expect(screen.getByText("Pending")).toBeTruthy();
  await userEvent.click(screen.getByRole("tab", { name: "How my balance is made up" }));
  expect(await screen.findByText("Leave for 2027")).toBeTruthy();
  cleanup(); forgetSession();
  open("/my-leave", ["CanViewOwnLeave"], false);
  expect(await screen.findByText(/not linked to an employee record/)).toBeTruthy();
});

it("searches and clears the department filter on leave balances", async () => {
  const user = userEvent.setup();
  open("/hr/leave-balances", [view]);
  await screen.findByText("Not confirmed");
  const department = await screen.findByRole("combobox", { name: "Department" });
  await user.click(department);
  await user.type(await screen.findByLabelText("Search Department"), "prod");
  await user.click(await screen.findByRole("option", { name: "Production" }));
  expect(department.textContent).toContain("Production");
  await user.click(screen.getByLabelText("Clear Department"));
  expect(department.textContent).toContain("All departments");
});
