import { expect, it } from "vitest";
import { CalendarMode, RosterStatus, ScheduleStatus, type Schedule, type Assignment } from "./schemas/contracts";
import { calendarRange, visibleAssignments, assignmentProblem } from "./lib/calendar";
import { exchangeChoices } from "./lib/exchange";
import { assignmentReconciliation, swapReconciliation } from "./lib/reconcile";
import { rosterResultSchema } from "@/shared/shifts/roster-result";
const id = "01a152ee-6948-7e40-a0f0-8c01e2a43ea9";
const employeeId = "79e15fc7-4f91-45e3-abbb-330d35956510";
const schedule: Schedule = {
  id,
  scheduleName: "Week",
  startDate: "2099-01-05T00:00:00Z",
  endDate: "2099-01-06T00:00:00Z",
  frequency: 0,
  departmentId: id,
  scheduleStatus: ScheduleStatus.New,
  rosterStatus: RosterStatus.Draft,
  shiftType: [{ id, shiftName: "Day", startTime: "08:00:00", endTime: "16:00:00" }],
};
const row: Assignment = {
  employees: [{ employeeId, firstName: "Employee" }],
  scheduleDate: schedule.startDate,
  shiftCategory: { id, name: "A" },
  shiftType: { shiftTypeId: id, shiftName: "Day" },
  shiftSchedule: { scheduleId: id, scheduleName: "Week", startDate: schedule.startDate, endDate: schedule.endDate },
};
const body = { shiftScheduleId: id, shiftCategoryId: id, shiftTypeId: id, employeeIds: [employeeId] };
it("filters actual dates despite the server returning every assignment for a day query", () => {
  const rows = [row, { ...row, scheduleDate: schedule.endDate }];
  expect(visibleAssignments(rows, new Date("2099-01-05T00:00:00"), CalendarMode.Day)).toEqual([row]);
  expect(calendarRange(new Date("2026-10-21T00:00:00"), CalendarMode.Week)).toEqual({ from: "2026-10-19", to: "2026-10-25" });
  expect(calendarRange(new Date("2024-02-15T00:00:00"), CalendarMode.Month)).toEqual({ from: "2024-02-01", to: "2024-02-29" });
});
it("rejects duplicate employee groups, foreign schedule identity and out-of-range dates", () => {
  expect(assignmentProblem([row], schedule)).toBeNull();
  expect(assignmentProblem([row, row], schedule)).toMatch(/repeated/);
  expect(assignmentProblem([{ ...row, employees: [...row.employees, ...row.employees] }], schedule)).toMatch(/repeated employee/);
  expect(assignmentProblem([{ ...row, scheduleDate: "2100-01-01T00:00:00Z" }], schedule)).toMatch(/outside/);
});
it("compares the calendar with the days the server reported", () => {
  const reported = (days: number) => rosterResultSchema.parse({ assigned: [{ employeeId, days }], skipped: [{ name: "Kofi", reason: "Not an active employee." }] });
  expect(assignmentReconciliation([row], [body], reported(2))).toMatch(/does not show every day/);
  expect(assignmentReconciliation([row, { ...row, scheduleDate: schedule.endDate }], [body], reported(2))).toBeNull();
  expect(assignmentReconciliation([row], [body], rosterResultSchema.parse({}))).toMatch(/rostered nobody/);
});
it("verifies a replacement and preserves all other assignments", () => {
  const newId = "02157256-a433-4895-a50d-ea5d67beb3b9";
  const command = { shiftScheduleId: id, shiftCategoryId: id, shiftTypeId: id, scheduleDate: row.scheduleDate, employeeId, newEmployeeId: newId };
  expect(swapReconciliation([row], [{ ...row, employees: [{ employeeId: newId }] }], command)).toBeNull();
  expect(swapReconciliation([row], [row], command)).toMatch(/not confirmed/);
});
it("verifies both halves of an exchange", () => {
  const other = "02157256-a433-4895-a50d-ea5d67beb3b9";
  const later = { ...row, scheduleDate: schedule.endDate, employees: [{ employeeId: other, firstName: "Kofi" }] };
  const command = { shiftScheduleId: id, shiftCategoryId: id, shiftTypeId: id, scheduleDate: row.scheduleDate, employeeId, newEmployeeId: other,
    return: { shiftCategoryId: id, shiftTypeId: id, scheduleDate: later.scheduleDate } };
  const swapped = [{ ...row, employees: [{ employeeId: other }] }, { ...later, employees: [{ employeeId }] }];
  expect(swapReconciliation([row, later], swapped, command)).toBeNull();
  expect(swapReconciliation([row, later], [{ ...row, employees: [{ employeeId: other }] }, later], command)).toMatch(/exchange was not confirmed/);
  expect(exchangeChoices([row, later], row, employeeId, "2098-01-01")).toEqual([{ employee: later.employees[0], shifts: [later] }]);
  // Not the same shift, and not one that has passed.
  expect(exchangeChoices([{ ...row, employees: [...row.employees, ...later.employees] }], row, employeeId, "2098-01-01")).toEqual([]);
  expect(exchangeChoices([later], row, employeeId, "2100-01-01")).toEqual([]);
});
