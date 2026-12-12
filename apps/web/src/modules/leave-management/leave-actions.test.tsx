// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { LeaveActions } from "./components/leave-actions";
import type { Leave } from "./lib/leave";
const from = new Date();
from.setUTCDate(from.getUTCDate() - 1);
const to = new Date();
to.setUTCDate(to.getUTCDate() + 1);
const original: Leave = {
  id: "leave1",
  employeeId: "employee1",
  employee: { id: "employee1", firstName: "Ama", department: { id: "department1" } },
  leaveStatus: 1,
  requestCategory: 0,
  startDate: from.toISOString(),
  endDate: to.toISOString(),
};
function open(leave = original, extra: string[] = [], keys = ["CanViewLeaveRequests", "CanRecallLeave", "CanCancelLeave", "CanEditLeaveRequest"]) {
  const backend = stubBackend({ permissions: [...keys, ...extra] });
  const auth = backend.fetcher.getMockImplementation();
  const state = { fresh: structuredClone(leave), approved: [structuredClone(leave)], status: 204 };
  const writes: { path: string; body: string; audit: string | null }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") {
      writes.push({ path, body: await input.clone().text(), audit: input.headers.get("Module") });
      return new Response(null, { status: state.status });
    }
    if (path === "/api/v1/leave-request/leave1") return Response.json(state.fresh);
    if (path === "/api/v1/leave-request") return Response.json({ data: state.approved, pageIndex: 1, pageCount: 1, totalRecordCount: state.approved.length });
    return new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter([{ path: "/", element: <LeaveActions row={leave} detail /> }]);
  render(
    <SessionProvider>
      <ApiProvider>
        <RouterProvider router={router} />
      </ApiProvider>
    </SessionProvider>,
  );
  return { state, writes };
}
afterEach(() => {
  cleanup();
  forgetSession();
});
it("rechecks status before cancelling an approved request", async () => {
  const user = userEvent.setup();
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + 5);
  const page = open({ ...original, startDate: start.toISOString(), endDate: start.toISOString() });
  await user.click(await screen.findByRole("button", { name: "Actions for Ama" }));
  await user.click(await screen.findByRole("menuitem", { name: "Cancel approved leave" }));
  page.state.fresh = { ...page.state.fresh, leaveStatus: 6 };
  await user.click(await screen.findByRole("button", { name: "Cancel leave" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("changed"));
  expect(page.writes).toHaveLength(0);
});
it("sends a confirmed cancellation with audit headers and shows server refusal without a second write", async () => {
  const user = userEvent.setup();
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + 5);
  const page = open({ ...original, startDate: start.toISOString(), endDate: start.toISOString() });
  page.state.status = 409;
  await user.click(await screen.findByRole("button", { name: "Actions for Ama" }));
  await user.click(await screen.findByRole("menuitem", { name: "Cancel approved leave" }));
  await user.click(await screen.findByRole("button", { name: "Cancel leave" }));
  await screen.findByRole("alert");
  expect(page.writes).toHaveLength(1);
  expect(page.writes[0]).toMatchObject({ path: "/api/v1/leave-request/leave1/cancel", audit: "HR Management" });
  expect(screen.getByRole("dialog")).toBeTruthy();
});
it("cancels an employee's waiting request, only for those who may cancel leave", async () => {
  const waiting: Leave = { ...original, leaveStatus: 0 };
  const page = open(waiting);
  await chooseAction("Actions for Ama", "Cancel request");
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel request" }));
  await waitFor(() => expect(page.writes).toHaveLength(1));
  expect(page.writes[0]?.path).toBe("/api/v1/leave-request/leave1/cancel");
  cleanup();
  const other = open(waiting, [], ["CanViewLeaveRequests", "CanEditLeaveRequest"]);
  await openMenu("Actions for Ama");
  expect(screen.queryByRole("menuitem", { name: "Cancel request" })).toBeNull();
  expect(other.writes).toHaveLength(0);
});
it("recalls the chosen request, even when the employee has another approved one", async () => {
  const page = open();
  await chooseAction("Actions for Ama", "Recall employee");
  const dialog = await screen.findByRole("dialog");
  await userEvent.click(await within(dialog).findByRole("button", { name: /Return date/ }));
  const today = (await screen.findAllByRole("gridcell")).find((cell) => cell.dataset["today"] === "true");
  if (!today) throw new Error("The calendar does not mark today");
  await userEvent.click(within(today).getByRole("button"));
  fireEvent.change(await within(dialog).findByRole("textbox", { name: /Reason/ }), { target: { value: "Needed on the line" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Confirm change" }));
  await waitFor(() => expect(page.writes).toHaveLength(1));
  expect(page.writes[0]?.path).toBe("/api/v1/leave-request/recall");
  expect(JSON.parse(page.writes[0]?.body ?? "{}")).toMatchObject({ employeeId: "employee1", leaveRequestId: "leave1", recallReason: "Needed on the line" });
});
it("offers a rejected request again only to those who may request leave", async () => {
  const rejected: Leave = { ...original, leaveStatus: 2 };
  open(rejected);
  await openMenu("Actions for Ama");
  expect(screen.queryByRole("menuitem", { name: "Reapply rejected request" })).toBeNull();
  cleanup();
  open(rejected, ["CanCreateLeaveRequest"]);
  await openMenu("Actions for Ama");
  expect(screen.getByRole("menuitem", { name: "Reapply rejected request" })).toBeTruthy();
});
