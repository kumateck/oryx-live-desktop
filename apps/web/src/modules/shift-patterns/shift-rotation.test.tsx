// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { RosterCrewsDialog } from "@/modules/shift-planning/components/roster-crews-dialog";
import { crewRosterBody } from "@/modules/shift-planning/schemas/crew-roster";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { scheduleSchema } from "@/shared/shifts/contracts";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import CrewsRoute from "../../pages/(workspace)/settings/shift-crews/page";
import PatternsRoute from "../../pages/(workspace)/settings/shift-patterns/page";
import { patternFormSchema } from "./pattern-form";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const id = "01a152ee-6948-7e40-a0f0-8c01e2a43ea9";
const person = "79e15fc7-4f91-45e3-abbb-330d35956510";
const schedule = scheduleSchema.parse({ id, scheduleName: "January", startDate: "2099-01-07T00:00:00Z", endDate: "2099-02-07T00:00:00Z", frequency: 2, departmentId: id, scheduleStatus: 0, shiftType: [{ id, shiftName: "Morning", startTime: "06:00 AM", endTime: "02:00 PM" }] });
const crews = [{ id: "crew-a", name: "Crew A", departmentId: id, departmentName: "Tablets", members: [{ employeeId: person, name: "Ama Mensah", staffNumber: "E1", canBeRostered: true }, { employeeId: "gone", name: "Kofi Boateng", staffNumber: "E2", canBeRostered: false }] },
  { id: "crew-b", name: "Crew B", departmentId: id, departmentName: "Tablets", members: [{ employeeId: "b", name: "Esi Owusu", staffNumber: "E3", canBeRostered: true }] }];
const patterns = [{ id: "pattern", name: "Mornings", averageWeeklyHours: 56, problem: "56 hours is over the weekly limit of 40.", warnings: ["4 night shifts in a row."], days: [{ position: 1, shiftTypeId: id, shiftName: "Morning" }, { position: 2, shiftTypeId: null, shiftName: null }] }];

function open(address: string, permissions: string[], refusal?: Response) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const writes: { call: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") {
      writes.push({ call: `${input.method} ${path}`, body: await input.clone().text() });
      if (refusal) return refusal.clone();
      if (path.endsWith("/roster-crews")) return Response.json({ assigned: [{ employeeId: person, name: "Ama Mensah", days: 20, daysAway: 0 }], skipped: [], holidaysOff: [], removedShifts: 0, warnings: ["More than 3 night shifts in a row: Ama Mensah."] });
      return new Response(null, { status: 204 });
    }
    if (path === "/api/v1/shift-crews") return Response.json(crews);
    if (path === "/api/v1/department") return Response.json({ data: [{ id: "log", name: "Logistics" }] });
    if (path === "/api/v1/shift-crews/candidates" && new URL(input.url).searchParams.get("departmentId") === "log")
      return Response.json([{ employeeId: "free", name: "Jo Mensah", staffNumber: "L1" }]);
    if (path === "/api/v1/shift-crews/candidates") return Response.json([{ employeeId: person, name: "Ama Mensah", staffNumber: "E1", shiftCrewId: "crew-a", shiftCrewName: "Crew A" }, { employeeId: "b", name: "Esi Owusu", shiftCrewId: "crew-b", shiftCrewName: "Crew B" }]);
    if (path === "/api/v1/shift-patterns") return Response.json(patterns);
    if (path === "/api/v1/shift-category") return Response.json({ data: [{ id, name: "Production" }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === "/api/v1/shift-type") return Response.json({ data: [{ id, shiftName: "Morning", startTime: "06:00 AM", endTime: "02:00 PM", applicableDays: [1] }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/crews", element: <CrewsRoute /> }, { path: "/patterns", element: <PatternsRoute /> }, { path: "/roster", element: <RosterCrewsDialog schedule={schedule} onClose={() => {}} /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}

it.each([["/settings/shift-crews", "CanViewShiftCrews"], ["/settings/shift-patterns", "CanViewShiftPatterns"]])("opens %s only with its own key", (path, key) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set([key]) })).toBe(true);
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set(["CanViewShiftSchedule", "CanCreateShiftSchedule"]) })).toBe(false);
});

it("shows crews to a viewer without any way to change them", async () => {
  open("/crews", ["CanViewShiftCrews"]);
  expect(await screen.findByText("Crew A")).toBeTruthy();
  expect(screen.getByText("No longer active in this department: Kofi Boateng")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Add crew/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Actions for Crew A" })).toBeNull();
});

it("saves a crew without the person who left, and deletes one after asking", async () => {
  const writes = open("/crews", ["CanViewShiftCrews", "CanEditShiftCrew", "CanDeleteShiftCrew"]);
  await chooseAction("Actions for Crew A", "Edit");
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText(/Saving takes out Kofi Boateng/)).toBeTruthy();
  await waitFor(() => expect(within(dialog).getByRole("button", { name: "Save crew" }).hasAttribute("disabled")).toBe(false));
  await userEvent.click(within(dialog).getByRole("button", { name: "Save crew" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/shift-crews/crew-a", body: JSON.stringify({ name: "Crew A", departmentId: id, employeeIds: [person] }) }]));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction("Actions for Crew B", "Delete");
  expect(writes).toHaveLength(1);
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete crew" }));
  await waitFor(() => expect(writes[1]?.call).toBe("DELETE /api/v1/shift-crews/crew-b"));
});

it("shows a pattern's days, limits and advice, with each action behind its key", async () => {
  open("/patterns", ["CanViewShiftPatterns", "CanDeleteShiftPattern", "CanViewShiftTypes"]);
  expect(await screen.findByText("1 × Morning, 1 off")).toBeTruthy();
  expect(screen.getByText(/over the weekly limit of 40/)).toBeTruthy();
  expect(screen.getByText("4 night shifts in a row.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Add pattern/ })).toBeNull();
  await openMenu("Actions for Mornings");
  expect(screen.queryByRole("menuitem", { name: "Edit" })).toBeNull();
  expect(screen.getByRole("menuitem", { name: "Delete" })).toBeTruthy();
});

it("sends a pattern as its days in order", async () => {
  const writes = open("/patterns", ["CanViewShiftPatterns", "CanEditShiftPattern", "CanViewShiftTypes"]);
  await chooseAction("Actions for Mornings", "Edit");
  fireEvent.change(await screen.findByRole("spinbutton", { name: "Days in part 1" }), { target: { value: "5" } });
  expect(screen.getByText("Repeats every 6 days")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Save pattern" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/shift-patterns/pattern", body: JSON.stringify({ name: "Mornings", days: [id, id, id, id, id, null] }) }]));
});

it("refuses a pattern with no shift, an unfinished part or too many days", () => {
  const shift = { value: id, label: "Morning" }, off = { value: "off", label: "Day off" };
  const problem = (runs: { shift: { value: string; label: string } | null; days: number }[]) => patternFormSchema.safeParse({ name: "P", runs }).error?.issues[0]?.message;
  expect([problem([{ shift: off, days: 2 }]), problem([{ shift: null, days: 2 }]), problem([{ shift, days: 30 }, { shift: off, days: 30 }]), problem([{ shift, days: 5 }, { shift: off, days: 2 }])])
    .toEqual(["Add at least one shift", "Choose a shift or a day off", "A pattern is at most 56 days long", undefined]);
});

it("rosters crews spread over the pattern and shows the advice that comes back", async () => {
  const user = userEvent.setup();
  const writes = open("/roster", ["CanCreateShiftSchedule", "CanViewShiftCrews", "CanViewShiftPatterns", "CanViewShiftCategories"]);
  expect(await screen.findByText("2 people, 1 no longer in the department")).toBeTruthy();
  const pick = async (label: RegExp, choice: string) => { await user.click(await screen.findByRole("combobox", { name: label })); await user.click(await screen.findByRole("option", { name: choice })); };
  await pick(/Shift pattern/, "Mornings");
  expect(screen.getByText(/This pattern is over the limits/)).toBeTruthy();
  await pick(/Shift category/, "Production");
  for (const box of screen.getAllByRole("checkbox")) await user.click(box);
  await user.click(screen.getByRole("button", { name: "Spread crews evenly" }));
  await user.click(screen.getByRole("button", { name: "Roster crews" }));
  expect(await screen.findByText("More than 3 night shifts in a row: Ama Mensah.")).toBeTruthy();
  expect(writes).toEqual([{ call: `POST /api/v1/shift-schedules/${id}/roster-crews`, body: JSON.stringify({ shiftPatternId: "pattern", shiftCategoryId: id, patternStartDate: "2099-01-05T00:00:00.000Z",
    crews: [{ shiftCrewId: "crew-a", startsOnDay: 1 }, { shiftCrewId: "crew-b", startsOnDay: 2 }], replaceExisting: false }) }]);
});

it("does not roster crews for someone who may only look at schedules", async () => {
  const writes = open("/roster", ["CanViewShiftSchedule", "CanViewShiftCrews", "CanViewShiftPatterns", "CanViewShiftCategories"]);
  await screen.findByText("2 people, 1 no longer in the department");
  expect(screen.getByRole("button", { name: "Roster crews" }).hasAttribute("disabled")).toBe(true);
  expect(writes).toHaveLength(0);
  expect(crewRosterBody({ pattern: null, category: null, start: null, crews: [], replace: false })).toBeNull();
});

it("offers an unassigned person in the chosen department for a new crew", async () => {
  open("/crews", ["CanViewShiftCrews", "CanCreateShiftCrew"]);
  await userEvent.click(await screen.findByRole("button", { name: /Add crew/ }));
  await userEvent.click(await screen.findByRole("combobox", { name: /^Department/ }));
  await userEvent.click(await screen.findByRole("option", { name: "Logistics" }));
  await userEvent.click(await screen.findByText("Select people"));
  await userEvent.click(await screen.findByText("Jo Mensah · L1"));
});
