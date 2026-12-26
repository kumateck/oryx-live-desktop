import { z } from "zod";
const text = z.string().nullish();
const period = { startDate: z.string(), endDate: z.string(), notUploaded: z.array(z.object({ date: z.string(), shiftsPlanned: z.number().int() })) };
const day = z.object({
  employeeId: text, late: z.boolean().nullish(), leftEarly: z.boolean().nullish(), corrected: z.boolean().nullish(),
  date: z.string(), staffNumber: text, staffName: text, department: text, shiftName: text, plannedStart: text, plannedEnd: text, clockIn: text, clockOut: text, status: z.number().int(),
  lateMinutes: z.number(), leftEarlyMinutes: z.number(), minutesBeforeShift: z.number(), minutesAfterShift: z.number(), plannedHours: z.number(), workedHours: z.number(),
  missingClockIn: z.boolean(), missingClockOut: z.boolean(),
});
const person = z.object({
  staffNumber: text, staffName: text, department: text, month: z.string(), shiftsExpected: z.number(), shiftsAttended: z.number(), daysAbsent: z.number(), daysWithMissingPunch: z.number(), daysLate: z.number(),
  plannedHours: z.number(), workedHours: z.number(), extraHours: z.number(), hoursWithoutShift: z.number(),
});
const trend = z.object({
  period: z.string(), department: text, shiftsExpected: z.number(), shiftsAttended: z.number(), absent: z.number(), late: z.number(), leftEarly: z.number(), missingPunches: z.number(), attendancePercent: z.number().nullish(),
});
export const attendanceExceptionsSchema = z.object({ ...period, lateOrEarly: z.array(day), absent: z.array(day), missingPunches: z.array(day), outsideShift: z.array(day) });
export const attendanceHoursSchema = z.object({ ...period, people: z.array(person), days: z.array(day) });
export const attendanceTrendSchema = z.object({ ...period, departments: z.array(trend), days: z.array(trend) });
export type AttendanceDay = z.infer<typeof day>;
export type AttendancePerson = z.infer<typeof person>;
export type AttendanceTrendRow = z.infer<typeof trend>;
export type AttendanceExceptions = z.infer<typeof attendanceExceptionsSchema>;
export type AttendanceHours = z.infer<typeof attendanceHoursSchema>;
export type AttendanceTrend = z.infer<typeof attendanceTrendSchema>;
