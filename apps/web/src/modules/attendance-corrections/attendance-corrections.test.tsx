// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { ApiProvider } from "@/shared/api/api-provider";
import { ClockState } from "@/shared/attendance/corrections-api";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction } from "@/test/menu";
import CorrectionsRoute from "../../pages/(workspace)/hr/attendance-corrections/page";
import SettingsRoute from "../../pages/(workspace)/settings/attendance-settings/page";
import { missingTimes, startOf } from "./missing-table";
import { siteTime, siteTimeText } from "./site-time";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const [view, create, withdraw] = ["CanViewAttendanceCorrections", "CanCreateAttendanceCorrection", "CanWithdrawAttendanceCorrection"];
const night = { employeeId: "ama", date: "2026-03-02T00:00:00Z", staffNumber: "E1", staffName: "Ama Mensah", department: "Tablets", shiftName: "Night", plannedStart: "2026-03-02T19:00:00Z", plannedEnd: "2026-03-03T07:00:00Z",
  clockIn: "2026-03-02T19:00:00Z", clockOut: null, status: 1, lateMinutes: 0, leftEarlyMinutes: 0, minutesBeforeShift: 0, minutesAfterShift: 0, plannedHours: 12, workedHours: 0, missingClockIn: false, missingClockOut: true };
const entered = { id: "c1", staffName: "Kofi Boateng", staffNumber: "E2", department: "Tablets", timeStamp: "2026-03-02T15:00:00Z", workState: 1, reason: "Forgot to clock", enteredBy: "Efua Addo", enteredAt: "2026-03-03T09:00:00Z" };

function open(address: string, permissions: string[]) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const writes: { call: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname.replace("/api/v1/attendance-records", "");
    if (input.method !== "GET") { writes.push({ call: `${input.method} ${path}`, body: await input.clone().text() }); return input.method === "POST" ? Response.json("c2") : new Response(null, { status: 204 }); }
    if (path === "/corrections") return Response.json([entered]);
    if (path === "/settings") return Response.json({ lateAfterMinutes: 15, earlyBeforeMinutes: 0, outsideShiftMinutes: 30 });
    if (path === "/reports/exceptions") return Response.json({ startDate: night.date, endDate: night.date, notUploaded: [], lateOrEarly: [], absent: [], missingPunches: [night], outsideShift: [] });
    if (path === "/api/v1/department") return Response.json({ data: [] });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/hr/attendance-corrections", element: <CorrectionsRoute /> }, { path: "/settings/attendance-settings", element: <SettingsRoute /> }]
    .map((route) => ({ ...route, element: <PageSearchProvider>{route.element}</PageSearchProvider> })), { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}

it.each([["/hr/attendance-corrections", view], ["/settings/attendance-settings", "CanViewAttendanceSettings"]])("opens %s only with its own key", (path, key) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  const may = (permissions: string[]) => canAccess(rule.access, { state: "authenticated", permissions: new Set(permissions) });
  expect([may([key]), may(["CanViewAttendanceReportUpload", "CanViewAttendanceExceptionsReport", create])]).toEqual([true, false]);
});

it("keeps the site's clock whatever the reader's time zone", () => {
  expect(siteTime(new Date(2026, 2, 3), "07:05 AM")).toBe("2026-03-03T07:05:00Z");
  expect(siteTime(new Date(2026, 2, 3), null)).toBeNull();
  expect(siteTimeText("2026-03-03T23:50:00Z")).toContain("23:50");
});

it("lists each missing time once and dates a night shift's clock-out on the next day", () => {
  const rows = missingTimes([night, { ...night, date: "2026-03-05T00:00:00Z", missingClockIn: true }]);
  expect(rows.map((row) => row.state)).toEqual([ClockState.Out, ClockState.In, ClockState.Out]);
  expect(rows[0] && startOf(rows[0])).toMatchObject({ employeeId: "ama", name: "Ama Mensah", date: new Date(2026, 2, 3), state: ClockState.Out });
  // An older server does not send who the line is for, so nothing can be entered from it.
  expect(startOf({ id: "x", day: { ...night, employeeId: null }, state: ClockState.In })).toBeNull();
});

it("enters a missing clock-out from the list", async () => {
  const user = userEvent.setup();
  const writes = open("/hr/attendance-corrections", [view, create, "CanViewAttendanceExceptionsReport"]);
  await screen.findByText("Ama Mensah");
  await chooseAction("Actions for Ama Mensah", "Enter the time");
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Save time" }));
  expect(await within(dialog).findByText("Say why it is entered by hand")).toBeTruthy();
  expect(writes).toEqual([]);
  fireEvent.change(within(dialog).getByLabelText(/^Time/), { target: { value: "07:10" } });
  await user.type(within(dialog).getByLabelText(/^Reason/), "Clock was offline");
  await user.click(within(dialog).getByRole("button", { name: "Save time" }));
  await waitFor(() => expect(writes[0]?.call).toBe("POST /corrections"));
  expect(JSON.parse(writes[0]?.body ?? "{}")).toEqual({ employeeId: "ama", timeStamp: "2026-03-03T07:10:00Z", workState: 1, reason: "Clock was offline" });
});

it("shows people who may only view no way to change anything", async () => {
  open("/hr/attendance-corrections", [view]);
  expect(await screen.findByText("Kofi Boateng")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Enter a missing time" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Actions for Kofi Boateng" })).toBeNull();
  expect(screen.queryByText("Missing times")).toBeNull();
});

it("withdraws a correction with a reason", async () => {
  const user = userEvent.setup();
  const writes = open("/hr/attendance-corrections", [view, withdraw]);
  await screen.findByText("Kofi Boateng");
  await chooseAction("Actions for Kofi Boateng", "Withdraw");
  const dialog = await screen.findByRole("dialog");
  await user.type(within(dialog).getByRole("textbox"), "Wrong person");
  await user.click(within(dialog).getByRole("button", { name: "Withdraw" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /corrections/c1/withdraw", body: JSON.stringify({ reason: "Wrong person" }) }]));
});

it("saves the lateness limit only for people who may change it", async () => {
  open("/settings/attendance-settings", ["CanViewAttendanceSettings"]);
  await screen.findByText("You can view these settings but not change them.");
  cleanup();
  const user = userEvent.setup();
  const writes = open("/settings/attendance-settings", ["CanViewAttendanceSettings", "CanManageAttendanceSettings"]);
  const field = await screen.findByLabelText(/^Minutes allowed after a shift starts/);
  await user.clear(field); await user.type(field, "10");
  await user.click(screen.getByRole("button", { name: "Save attendance settings" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /settings"));
  expect(JSON.parse(writes[0]?.body ?? "{}")).toEqual({ lateAfterMinutes: 10, earlyBeforeMinutes: 0, outsideShiftMinutes: 30 });
});
