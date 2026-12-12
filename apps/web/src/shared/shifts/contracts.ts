import { z } from "zod";
export enum ScheduleStatus {
  New,
  Assigned,
  InProgress,
  Cancelled,
  Expired,
}
/** Staff see only a published roster. Once published, each change needs a reason. */
export enum RosterStatus {
  Draft,
  Submitted,
  Published,
}
export enum CalendarMode {
  Week,
  Month,
  Year,
  Day,
}
export const statuses = ["New", "Assigned", "In progress", "Cancelled", "Expired"];
export const rosterStatuses = ["Draft", "Waiting for approval", "Published"];
export const frequencies = ["Week", "Two weeks", "Month", "Quarter", "Half year", "Year"];
export const audit = { module: "HR Management", subModule: "Shift Planning" };
/** The roster state of a listed schedule, which the generated type does not carry yet. */
export const rosterStatusSchema = z.object({ rosterStatus: z.enum(RosterStatus).default(RosterStatus.Draft) }).transform((row) => row.rosterStatus);
const date = z.string().refine((v) => Number.isFinite(Date.parse(v)), "Invalid schedule date.");
export const scheduleSchema = z.object({
  id: z.uuid(),
  scheduleName: z.string(),
  startDate: date,
  endDate: date,
  frequency: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  departmentId: z.uuid(),
  scheduleStatus: z.enum(ScheduleStatus),
  rosterStatus: z.enum(RosterStatus).default(RosterStatus.Draft),
  shiftType: z.array(
    z.object({
      id: z.uuid(),
      shiftName: z.string(),
      startTime: z.string(),
      endTime: z.string(),
      applicableDays: z.array(z.number().int().min(0).max(6)).nullish(),
    }),
  ),
  department: z.object({ id: z.uuid(), name: z.string().nullish(), code: z.string().nullish() }).nullish(),
});
export const employeeSchema = z.object({
  employeeId: z.uuid(),
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  staffNumber: z.string().nullish(),
  department: z.string().nullish(),
  designation: z.string().nullish(),
  type: z.string().nullish(),
});
export const assignmentSchema = z.object({
  employees: z.array(employeeSchema),
  scheduleDate: date,
  shiftCategory: z.object({ id: z.uuid(), name: z.string().nullish() }),
  shiftType: z.object({ shiftTypeId: z.uuid(), shiftName: z.string().nullish() }),
  shiftSchedule: z.object({ scheduleId: z.uuid(), scheduleName: z.string().nullish(), startDate: date, endDate: date }),
});
export type Schedule = z.infer<typeof scheduleSchema>;
export type Assignment = z.infer<typeof assignmentSchema>;
export type ShiftEmployee = z.infer<typeof employeeSchema>;
export interface AssignBody {
  employeeIds: string[];
  shiftScheduleId: string;
  shiftCategoryId: string;
  shiftTypeId: string;
  reason?: string;
}
/** Adds or removes people for a range of days inside the schedule. */
export interface ChangeBody {
  shiftCategoryId: string;
  shiftTypeId: string;
  scheduleDate: string;
  endDate: string;
  addEmployeeIds: string[];
  removeEmployeeIds: string[];
  reason?: string;
}
export interface ReturnShift {
  shiftCategoryId: string;
  shiftTypeId: string;
  scheduleDate: string;
}
export interface SwapBody {
  employeeId: string;
  newEmployeeId: string;
  shiftScheduleId: string;
  shiftCategoryId: string;
  shiftTypeId: string;
  scheduleDate: string;
  /** The new employee's shift that the first employee takes in exchange. */
  return?: ReturnShift;
  reason?: string;
}
/** Finds the shift a person works on a day. */
export const onShift = (r: Assignment, shift: ReturnShift, employeeId: string): boolean =>
  r.scheduleDate.slice(0, 10) === shift.scheduleDate.slice(0, 10) &&
  r.shiftCategory.id === shift.shiftCategoryId &&
  r.shiftType.shiftTypeId === shift.shiftTypeId &&
  r.employees.some((e) => e.employeeId === employeeId);
export const assignmentKey = (r: Assignment): string => `${r.scheduleDate.slice(0, 10)}:${r.shiftCategory.id}:${r.shiftType.shiftTypeId}`;
export const employeeName = (e: ShiftEmployee): string => `${e.firstName ?? ""} ${e.lastName ?? ""}`.trim() || e.staffNumber || "Employee name unavailable";
