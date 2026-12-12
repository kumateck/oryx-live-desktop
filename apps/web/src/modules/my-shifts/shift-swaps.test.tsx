// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { RosterPanel } from "@/modules/shift-planning/components/roster-panel";
import { RemoveDialog } from "@/modules/shift-planning/components/remove-dialog";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { scheduleWriteProblem } from "@/shared/shifts/calendar";
import { RosterStatus, scheduleSchema, type Assignment } from "@/shared/shifts/contracts";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction } from "@/test/menu";
import MyShiftsRoute from "../../pages/(workspace)/my-shifts/page";
import RulesRoute from "../../pages/(workspace)/settings/shift-roster-rules/page";
import SwapsRoute from "../../pages/(workspace)/shift-swaps/page";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const id = "01a152ee-6948-7e40-a0f0-8c01e2a43ea9";
const me = "79e15fc7-4f91-45e3-abbb-330d35956510";
const schedule = (rosterStatus: RosterStatus) => scheduleSchema.parse({ id, scheduleName: "January", startDate: "2099-01-05T00:00:00Z", endDate: "2099-01-11T00:00:00Z", frequency: 0, departmentId: id, scheduleStatus: 1, rosterStatus, shiftType: [{ id, shiftName: "Morning", startTime: "06:00 AM", endTime: "02:00 PM" }] });
const shift = { id: "shift-1", scheduleDate: "2099-01-05T00:00:00Z", shiftName: "Morning", startTime: "06:00:00", endTime: "14:00:00", scheduleName: "January", categoryName: "Packing" };
const swap = { id: "swap-1", requesterId: "ama", requesterName: "Ama Mensah", colleagueId: me, colleagueName: "Kofi Boateng", scheduleDate: "2099-01-06T00:00:00Z", shiftName: "Morning", startTime: "06:00:00", endTime: "14:00:00", reason: "Family event", status: 0, requestedAt: "2099-01-01T08:00:00Z" };
const roster = { status: 0, version: 0, approvalRequired: true, publishBy: "2098-12-22T00:00:00Z", approvalBlock: null, conflicts: [], holidaysRostered: [], history: [] };
const assignment: Assignment = { employees: [{ employeeId: me, firstName: "Ama" }], scheduleDate: "2099-01-05T00:00:00Z", shiftCategory: { id, name: "Packing" }, shiftType: { shiftTypeId: id, shiftName: "Morning" }, shiftSchedule: { scheduleId: id, startDate: "2099-01-05T00:00:00Z", endDate: "2099-01-11T00:00:00Z" } };

function open(address: string, permissions: string[], state: { roster?: object; published?: RosterStatus } = {}) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const writes: { call: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") {
      writes.push({ call: `${input.method} ${path}`, body: await input.clone().text() });
      if (path.endsWith("/update-schedule")) return Response.json({ assigned: [], skipped: [], holidaysOff: [], removedShifts: 1 });
      return new Response(null, { status: 204 });
    }
    if (path.endsWith("/roster")) return Response.json({ ...roster, ...state.roster });
    if (path === "/api/v1/my-shifts") return Response.json({ isEmployee: true, employeeId: me, swaps: 0, shifts: [shift] });
    if (path === "/api/v1/my-shifts/swaps") return Response.json([swap]);
    if (path === "/api/v1/my-shifts/shift-1/colleagues") return Response.json([{ employeeId: "esi", name: "Esi Owusu", available: true }]);
    if (path === "/api/v1/my-shifts/shift-1/colleagues/esi/shifts") return Response.json([]);
    if (path === "/api/v1/shift-swaps") return Response.json({ data: [{ ...swap, status: 1 }], pageIndex: 1, totalRecordCount: 1 });
    if (path === "/api/v1/shift-roster-rules") return Response.json({ approvalRequired: true, noticeDays: 14, swaps: 0 });
    return new Response(null, { status: 404 });
  });
  const current = schedule(state.published ?? RosterStatus.Draft);
  const router = createMemoryRouter([{ path: "/mine", element: <MyShiftsRoute /> }, { path: "/swaps", element: <SwapsRoute /> }, { path: "/rules", element: <RulesRoute /> }, { path: "/roster", element: <RosterPanel schedule={current} /> },
    { path: "/remove", element: <RemoveDialog schedule={current} assignment={assignment} employee={assignment.employees[0]!} onClose={() => {}} /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}

it.each([["/my-shifts", "CanViewOwnShifts"], ["/shift-swaps", "CanViewShiftSwapRequests"], ["/settings/shift-roster-rules", "CanViewShiftRosterRules"]])("opens %s only with its own key", (path, key) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set([key]) })).toBe(true);
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set(["CanViewShiftSchedule", "CanCreateShiftSchedule", "CanEditShiftSchedule"]) })).toBe(false);
});

it("shows shift hours the way the rest of Oryx does", async () => {
  open("/mine", ["CanViewOwnShifts"]);
  expect((await screen.findAllByText(/06:00 AM – 02:00 PM/)).length).toBeGreaterThan(0);
  expect(screen.queryByText(/14:00:00/)).toBeNull();
});

it("locks a submitted roster and leaves a published one to those with the key", () => {
  expect(scheduleWriteProblem(schedule(RosterStatus.Submitted))).toMatch(/waiting for approval/);
  expect(scheduleWriteProblem(schedule(RosterStatus.Published))).toBeNull();
});

it("shows a viewer the state of a roster without any step to take", async () => {
  open("/roster", ["CanViewShiftSchedule"]);
  expect(await screen.findByText("Staff cannot see these shifts yet.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit for approval" })).toBeNull();
});

it("submits a draft after asking, and says what stops it", async () => {
  const writes = open("/roster", ["CanViewShiftSchedule", "CanSubmitShiftRoster"], { roster: { conflicts: [{ employeeId: me, name: "Ama Mensah", reason: "On approved leave on 6 Jan 2099." }] } });
  expect(await screen.findByText(/On approved leave on 6 Jan 2099/)).toBeTruthy();
  await userEvent.click(await screen.findByRole("button", { name: "Submit for approval" }));
  expect(writes).toHaveLength(0);
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Submit for approval" }));
  await waitFor(() => expect(writes[0]?.call).toBe(`POST /api/v1/shift-schedules/${id}/roster/submit`));
});

it("shows where a roster is short of people", async () => {
  open("/roster", ["CanViewShiftSchedule"], { roster: { stopShortRosters: true, gaps: [{ lineName: "Packing line 1", shiftName: "Morning", reason: "2 of 4 people", days: ["2099-01-05T00:00:00Z"] }] } });
  expect(await screen.findByText(/2 of 4 people/)).toBeTruthy();
  expect(screen.getByText("Short of people. Fill these before publishing:")).toBeTruthy();
});

it("does not let the person who prepared a roster approve it, but lets them return it with a reason", async () => {
  const writes = open("/roster", ["CanViewShiftSchedule", "CanApproveShiftRoster"], { roster: { status: 1, approvalBlock: "You helped prepare this roster, so someone else must approve it." } });
  expect((await screen.findByRole("button", { name: "Approve and publish" })).hasAttribute("disabled")).toBe(true);
  expect(screen.queryByRole("button", { name: "Withdraw" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Return" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Nobody covers Friday" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Return roster" }));
  await waitFor(() => expect(writes).toEqual([{ call: `POST /api/v1/shift-schedules/${id}/roster/return`, body: JSON.stringify({ reason: "Nobody covers Friday" }) }]));
});

it("changes a published roster only with a reason", async () => {
  const writes = open("/remove", ["CanViewShiftSchedule", "CanEditShiftSchedule", "CanChangePublishedShiftRoster"], { published: RosterStatus.Published });
  // The page is drawn again once the session is known, so the dialog is looked up after that.
  await waitFor(() => expect(screen.getByRole("button", { name: "Remove" }).hasAttribute("disabled")).toBe(false));
  const dialog = screen.getByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "Remove" }));
  expect((await within(dialog).findByRole("alert")).textContent).toMatch(/reason/);
  expect(writes).toHaveLength(0);
  fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Sick" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(writes[0]?.body).toContain('"reason":"Sick"'));
});

it("refuses to change a published roster without the key", async () => {
  const writes = open("/remove", ["CanViewShiftSchedule", "CanEditShiftSchedule"], { published: RosterStatus.Published });
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText(/You do not have permission/)).toBeTruthy();
  expect(within(dialog).getByRole("button", { name: "Remove" }).hasAttribute("disabled")).toBe(true);
  expect(writes).toHaveLength(0);
});

it("shows staff their shifts without swap actions when they may not swap", async () => {
  open("/mine", ["CanViewOwnShifts"]);
  expect(await screen.findByText("Mon, 05 Jan 2099")).toBeTruthy();
  expect(await screen.findByText("Family event")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Agree" })).toBeNull();
  expect(screen.queryByRole("button", { name: /Actions for Mon/ })).toBeNull();
});

it("asks a colleague to take a shift and agrees to one", async () => {
  const writes = open("/mine", ["CanViewOwnShifts", "CanRequestShiftSwap"]);
  await userEvent.click(await screen.findByRole("button", { name: "Agree" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Agree" }));
  await waitFor(() => expect(writes[0]?.call).toBe("POST /api/v1/my-shifts/swaps/swap-1/accept"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  await chooseAction(/Actions for Mon/, "Ask to swap");
  const dialog = await screen.findByRole("dialog");
  await waitFor(() => expect(within(dialog).getByRole("button", { name: "Ask colleague" }).hasAttribute("disabled")).toBe(false));
  await userEvent.click(await within(dialog).findByRole("combobox", { name: /^Colleague/ }));
  await userEvent.click(await screen.findByRole("option", { name: "Esi Owusu" }));
  fireEvent.change(await within(dialog).findByRole("textbox", { name: /Reason/ }), { target: { value: "Clinic" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Ask colleague" }));
  await waitFor(() => expect(writes[1]).toEqual({ call: "POST /api/v1/my-shifts/swaps", body: JSON.stringify({ shiftAssignmentId: "shift-1", colleagueId: "esi", returnAssignmentId: null, reason: "Clinic" }) }));
}, 30_000);

it("decides a swap only with the key", async () => {
  open("/swaps", ["CanViewShiftSwapRequests"]);
  expect(await screen.findByText("Ama Mensah")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for Ama Mensah" })).toBeNull();
  cleanup(); forgetSession();
  const writes = open("/swaps", ["CanViewShiftSwapRequests", "CanApproveShiftSwap"]);
  await chooseAction("Actions for Ama Mensah", "Approve");
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve swap" }));
  await waitFor(() => expect(writes[0]?.call).toBe("POST /api/v1/shift-swaps/swap-1/approve"));
});

it("shows the roster rules read-only without the manage key and saves them with it", async () => {
  open("/rules", ["CanViewShiftRosterRules"]);
  expect(await screen.findByText("You can view the roster rules but not change them.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save roster rules" })).toBeNull();
  cleanup(); forgetSession();
  const writes = open("/rules", ["CanViewShiftRosterRules", "CanManageShiftRosterRules"]);
  const days = await screen.findByRole("spinbutton");
  await userEvent.clear(days);
  await userEvent.type(days, "7");
  await userEvent.click(screen.getByRole("button", { name: "Save roster rules" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/shift-roster-rules", body: JSON.stringify({ approvalRequired: true, noticeDays: 7, swaps: 0, stopShortRosters: false }) }]));
});
