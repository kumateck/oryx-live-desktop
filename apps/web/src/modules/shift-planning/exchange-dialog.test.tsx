// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { scheduleSchema, type Assignment, type SwapBody } from "@/shared/shifts/contracts";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { CalendarRows } from "./components/calendar-rows";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
const id = "01a152ee-6948-7e40-a0f0-8c01e2a43ea9";
const ama = { employeeId: "79e15fc7-4f91-45e3-abbb-330d35956510", firstName: "Ama" };
const kofi = { employeeId: "02157256-a433-4895-a50d-ea5d67beb3b9", firstName: "Kofi" };
const schedule = scheduleSchema.parse({
  id, scheduleName: "Week", startDate: "2099-01-05T00:00:00Z", endDate: "2099-01-11T00:00:00Z", frequency: 0, departmentId: id, scheduleStatus: 1,
  shiftType: [{ id, shiftName: "Day", startTime: "08:00 AM", endTime: "04:00 PM" }],
});
const on = (date: string, person: typeof ama): Assignment => ({
  employees: [person], scheduleDate: date, shiftCategory: { id, name: "Packing" }, shiftType: { shiftTypeId: id, shiftName: "Day" },
  shiftSchedule: { scheduleId: id, startDate: schedule.startDate, endDate: schedule.endDate },
});
const [first, second] = ["2099-01-05T00:00:00Z", "2099-01-06T00:00:00Z"];
const before = [on(first, ama), on(second, kofi)];

function open(permissions: string[]) {
  const backend = stubBackend({ permissions });
  const session = backend.fetcher.getMockImplementation();
  const sent: SwapBody[] = [];
  const read: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") {
      const body: SwapBody = JSON.parse(await input.text());
      sent.push(body);
      return new Response(null, { status: 204 });
    }
    read.push(path);
    if (path.endsWith("/view")) return Response.json(sent.length ? [on(first, kofi), on(second, ama)] : before);
    if (path.includes("/shift-category/")) return Response.json({ id, name: "Packing" });
    return path.endsWith(id) ? Response.json(schedule) : new Response(null, { status: 404 });
  });
  rememberSession();
  const changed = vi.fn();
  const router = createMemoryRouter([{ path: "/", element: <CalendarRows schedule={schedule} rows={before} visible={[on(first, ama)]} onChanged={changed} /> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { sent, read, changed };
}
afterEach(() => { cleanup(); forgetSession(); });

it("exchanges two people's shifts without asking either of them", async () => {
  const user = userEvent.setup();
  const page = open(["CanViewShiftSchedule", "CanEditShiftSchedule", "CanViewEmployeeDetails", "CanViewShiftCategories"]);
  await chooseAction("Actions for Ama", "Exchange shifts");
  await user.click(await screen.findByRole("combobox", { name: /Colleague/ }));
  await user.click(await screen.findByRole("option", { name: /Kofi/ }));
  await user.click(screen.getByRole("combobox", { name: /Shift to take/ }));
  await user.click(await screen.findByRole("option", { name: /Packing/ }));
  await user.click(screen.getByRole("button", { name: "Confirm exchange" }));
  await waitFor(() => expect(page.changed).toHaveBeenCalled());
  expect(page.sent).toEqual([{ shiftScheduleId: id, shiftCategoryId: id, shiftTypeId: id, scheduleDate: first, employeeId: ama.employeeId, newEmployeeId: kofi.employeeId,
    return: { shiftCategoryId: id, shiftTypeId: id, scheduleDate: second } }]);
  expect(page.read.some((path) => path.endsWith("/available"))).toBe(false);
}, 30_000);

it("offers no exchange to someone who may only remove people", async () => {
  const page = open(["CanViewShiftSchedule", "CanEditShiftSchedule"]);
  await openMenu("Actions for Ama");
  expect(screen.queryByRole("menuitem", { name: "Exchange shifts" })).toBeNull();
  expect(page.sent).toHaveLength(0);
});
