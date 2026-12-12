// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { scheduleSchema, type Assignment, type ChangeBody } from "@/shared/shifts/contracts";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { CalendarRows } from "./components/calendar-rows";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
const id = "01a152ee-6948-7e40-a0f0-8c01e2a43ea9";
const employeeId = "79e15fc7-4f91-45e3-abbb-330d35956510";
function open(permissions: string[], year = "2099") {
  const schedule = scheduleSchema.parse({
    id, scheduleName: "Week", startDate: `${year}-01-05T00:00:00Z`, endDate: "2099-01-11T00:00:00Z", frequency: 0, departmentId: id, scheduleStatus: 1,
    shiftType: [{ id, shiftName: "Day", startTime: "08:00 AM", endTime: "04:00 PM" }],
  });
  const row: Assignment = {
    employees: [{ employeeId, firstName: "Ama" }], scheduleDate: schedule.startDate, shiftCategory: { id, name: "Packing" },
    shiftType: { shiftTypeId: id, shiftName: "Day" }, shiftSchedule: { scheduleId: id, startDate: schedule.startDate, endDate: schedule.endDate },
  };
  const backend = stubBackend({ permissions });
  const session = backend.fetcher.getMockImplementation();
  const sent: { path: string; body: ChangeBody }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    if (input.method !== "PUT") return new Response(null, { status: 404 });
    const body: ChangeBody = JSON.parse(await input.text());
    sent.push({ path: new URL(input.url).pathname, body });
    return Response.json({ assigned: [], skipped: [], holidaysOff: [], removedShifts: 5 });
  });
  rememberSession();
  const changed = vi.fn();
  const router = createMemoryRouter([{ path: "/", element: <CalendarRows schedule={schedule} rows={[row]} visible={[row]} onChanged={changed} /> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { sent, changed };
}
afterEach(() => { cleanup(); forgetSession(); });

it("takes a person off the rest of the schedule", async () => {
  const user = userEvent.setup();
  const page = open(["CanViewShiftSchedule", "CanEditShiftSchedule"]);
  await user.click(await screen.findByRole("button", { name: "Actions for Ama" }));
  await user.click(await screen.findByRole("menuitem", { name: /Remove from shift/ }));
  await user.click(await screen.findByRole("combobox", { name: "Days" }));
  await user.click(await screen.findByRole("option", { name: "This day to the end of the schedule" }));
  await user.click(screen.getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(page.changed).toHaveBeenCalled());
  expect(page.sent).toEqual([{ path: `/api/v1/shift-schedules/${id}/update-schedule`, body: {
    shiftCategoryId: id, shiftTypeId: id, scheduleDate: "2099-01-05T00:00:00Z", endDate: "2099-01-11T00:00:00Z", addEmployeeIds: [], removeEmployeeIds: [employeeId] } }]);
}, 30_000);

it.each([["without the edit permission", ["CanViewShiftSchedule"], "2099"], ["for a day that has passed", ["CanViewShiftSchedule", "CanEditShiftSchedule"], "2020"]])("offers no removal %s", async (_name, permissions, year) => {
  const page = open(permissions, year);
  await screen.findByText("Ama");
  await waitFor(() => expect(screen.queryByRole("button", { name: "Actions for Ama" })).toBeNull());
  expect(page.sent).toHaveLength(0);
});
