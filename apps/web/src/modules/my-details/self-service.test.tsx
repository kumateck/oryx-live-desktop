// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { payslip } from "@/modules/payroll-runs/payroll-fixture";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { notificationLabel, notificationLink } from "@/shared/notifications/notification-types";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import ChangesRoute from "../../pages/(workspace)/hr/employee-detail-changes/page";
import DetailsRoute from "../../pages/(workspace)/my-details/page";
import PayslipsRoute from "../../pages/(workspace)/my-payslips/page";
import PayslipRoute from "../../pages/(workspace)/my-payslips/[id]/page";
import { changeFormSchema, schemaFor, startValues } from "./schema";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const own = ["CanViewOwnDetails", "CanRequestOwnDetailChange"];
const decide = ["CanViewEmployeeDetailChanges", "CanApproveEmployeeDetailChange", "CanRejectEmployeeDetailChange"];
const bankKeys = ["CanViewEmployeeBankDetails", "CanEditEmployeeBankDetails", "CanManageCompensation"];
const values = [{ field: 2, kind: 0, value: "ask reception" }, { field: 5, kind: 0, value: "Single" }, { field: 14, kind: 1, value: "Old Bank" }, { field: 16, kind: 1, value: "001" }, { field: 18, kind: 2, value: null }];
const waiting = { id: "r1", staffName: "Ama Mensah", staffNumber: "E1", department: "Tablets", kind: 1, status: 0, reason: "Moved bank", requestedAt: "2026-12-20T09:00:00Z", isMine: false, lines: [{ field: 16, oldValue: "001", newValue: "12345678" }] };
const rejected = { ...waiting, id: "r2", kind: 2, status: 2, decidedAt: "2026-12-21T09:00:00Z", decidedBy: "Efua Addo", decisionNote: "Bring the card", lines: [{ field: 18, oldValue: null, newValue: "GHA-123456789-0" }] };
const mine = { isEmployee: true, name: "Ama Mensah", staffNumber: "E1", hasPay: true, values, requests: [waiting, rejected] };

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
    if (path in answers) return Response.json(answers[path]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([["/my-details", <DetailsRoute />], ["/my-payslips", <PayslipsRoute />], ["/my-payslips/:id", <PayslipRoute />], ["/hr/employee-detail-changes", <ChangesRoute />]]
    .map(([path, element]) => ({ path: String(path), element: <PageSearchProvider>{element}</PageSearchProvider> })), { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes: () => calls.filter((row) => !row.call.startsWith("GET")), reads: () => calls.filter((row) => row.call.startsWith("GET")).map((row) => row.call) };
}
const changes = (...rows: object[]) => ({ "/employee-detail-changes": { totalRecordCount: rows.length, data: rows } });

it.each([["/my-details", "CanViewOwnDetails"], ["/my-payslips", "CanViewOwnPayslip"], ["/my-payslips/x", "CanViewOwnPayslip"], ["/hr/employee-detail-changes", "CanViewEmployeeDetailChanges"]])("opens %s only with its own key", (path, key) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  const may = (permissions: string[]) => canAccess(rule.access, { state: "authenticated", permissions: new Set(permissions) });
  expect([may([key]), may(["CanViewPayslip", "CanViewEmployeeDetails", "CanViewOwnLeave"])]).toEqual([true, false]);
});

it("lists the person's payslips and opens one without sending who they are", async () => {
  const { reads } = open("/my-payslips", ["CanViewOwnPayslip"], { "/payroll/my-payslips": { pageIndex: 1, pageCount: 1, totalRecordCount: 1, data: [payslip] }, [`/payroll/my-payslips/${payslip.id}`]: payslip });
  const user = userEvent.setup();
  await user.click(await screen.findByRole("link", { name: / to / }));
  expect(await screen.findByRole("heading", { name: "My payslip" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /print/i })).toBeTruthy();
  expect(reads()).toContain(`GET /payroll/my-payslips/${payslip.id}`);
  expect(reads().some((call) => call.includes(payslip.employeeId))).toBe(false);
});

it("shows the record and the answers, and stops a second request of a kind", async () => {
  open("/my-details?tab=requests", own, { "/my-details": mine });
  expect(await screen.findByText("Bring the card")).toBeTruthy();
  await openMenu("Ask for a change");
  expect(screen.getByRole("menuitem", { name: /Bank details/ }).getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByRole("menuitem", { name: /Identity numbers/ }).getAttribute("aria-disabled")).toBeNull();
});

it("asks for new bank details and takes a request back", async () => {
  const { writes } = open("/my-details?tab=requests", own, { "/my-details": { ...mine, requests: [{ ...waiting, kind: 2, lines: rejected.lines }] } });
  await chooseAction("Ask for a change", /Bank details/);
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(await within(dialog).findByLabelText(/^Bank/), { target: { value: "New Bank" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Send request" }));
  expect(await within(dialog).findByText("Enter the account number at the new bank")).toBeTruthy();
  expect(writes()).toEqual([]);
  fireEvent.change(within(dialog).getByLabelText(/^Account number/), { target: { value: "12345678" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Send request" }));
  await waitFor(() => expect(writes()).toHaveLength(1));
  expect(writes()[0]?.call).toBe("POST /my-details/changes");
  expect(JSON.parse(writes()[0]?.body ?? "")).toEqual({ kind: 1, reason: "", bankName: "New Bank", bankBranch: "", bankAccountNumber: "12345678" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction("Actions for identity numbers", "Take back");
  fireEvent.click(await screen.findByRole("button", { name: "Take back request" }));
  await waitFor(() => expect(writes()[1]?.call).toBe("PUT /my-details/changes/r1/withdraw"));
});

it("checks only what the person changes", () => {
  const parsed = { ...mine, values: values.map((row) => ({ ...row })), requests: [] };
  const start = startValues(parsed), schema = schemaFor(parsed);
  expect(changeFormSchema.safeParse(start).success).toBe(true);
  const problems = (change: object) => { const result = schema.safeParse({ ...start, ...change }); return result.success ? [] : result.error.issues.map((issue) => issue.path[0]); };
  expect(problems({})).toEqual(["reason"]);
  // The phone number on record is not a number, and that does not stop another change.
  expect(problems({ lastName: "Owusu" })).toEqual([]);
  expect(problems({ other: "Add my son" })).toEqual([]);
  expect(problems({ phoneNumber: "call me" })).toEqual(["phoneNumber"]);
  expect(problems({ ghanaCardNumber: "123" })).toEqual(["ghanaCardNumber"]);
});

it("offers no change without the key, or to a login that is no employee", async () => {
  open("/my-details", ["CanViewOwnDetails"], { "/my-details": mine });
  expect(await screen.findByText("Old Bank")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Ask for a change" })).toBeNull();
  cleanup(); forgetSession();
  open("/my-details", own, { "/my-details": { isEmployee: false } });
  expect(await screen.findByText(/not linked to an employee record/)).toBeTruthy();
});

it("approves with the values shown and rejects with a reason", async () => {
  const { writes, reads } = open("/hr/employee-detail-changes", [...decide, ...bankKeys], changes(waiting));
  await chooseAction("Actions for Ama Mensah, bank details", "Approve");
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("This saves Account number: 12345678.")).toBeTruthy();
  fireEvent.change(await within(dialog).findByLabelText(/^Note/), { target: { value: "Called" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(writes()[0]).toEqual({ call: "PUT /employee-detail-changes/r1/approve", body: JSON.stringify({ note: "Called" }) }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction("Actions for Ama Mensah, bank details", "Reject");
  fireEvent.change(await screen.findByLabelText("Reason"), { target: { value: "Wrong bank" } });
  fireEvent.click(screen.getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(writes()[1]).toEqual({ call: "PUT /employee-detail-changes/r1/reject", body: JSON.stringify({ note: "Wrong bank" }) }));
  expect(reads()).toContain("GET /employee-detail-changes?status=0&page=1&pageSize=30");
});

it("offers no decision on one's own request or without the keys of that group", async () => {
  open("/hr/employee-detail-changes", [...decide, ...bankKeys], changes({ ...waiting, isMine: true }));
  expect(await screen.findByText("Yours: somebody else decides")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
  cleanup(); forgetSession();
  open("/hr/employee-detail-changes", [...decide, "CanViewEmployeeBankDetails"], changes(waiting));
  await openMenu("Actions for Ama Mensah, bank details");
  expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull();
  expect(screen.getByRole("menuitem", { name: "Reject" })).toBeTruthy();
});

it("names the two alerts and opens their pages", () => {
  expect([notificationLabel(38), notificationLink(38), notificationLink(39)]).toEqual(["Employee asked to change their details", "/hr/employee-detail-changes", "/my-details"]);
});
