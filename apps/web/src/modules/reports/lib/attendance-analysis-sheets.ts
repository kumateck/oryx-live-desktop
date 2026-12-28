import { reportDate, reportEnum, reportSheet, type ReportColumn, type ReportSheet } from "@/shared/reports/report-data";
import type { AttendanceDay, AttendanceExceptions, AttendanceHours, AttendanceTrend, AttendanceTrendRow } from "../schemas/attendance-analysis";
import type { ReportOutput } from "./report-model";
/** In the order of `AttendanceDayStatus` in oryx-backend. */
const statuses = ["Worked", "Missing clock-in or clock-out", "Absent", "On leave", "Approved absence", "Official duty", "Suspended", "Public holiday", "Not uploaded", "Not finished"];
const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
/** The site's clock time. The day is added when it is not the day the shift started. */
export function clockTime(value: string | null | undefined, day: string): string | null {
  if (!value) return null;
  return value.slice(0, 10) === day.slice(0, 10) ? value.slice(11, 16) : `${value.slice(11, 16)} (${reportDate(value)})`;
}
type Column = ReportColumn<AttendanceDay>;
const staff: Column = { label: "Staff", read: (row) => row.staffName };
const date: Column = { label: "Date", read: (row) => reportDate(row.date) };
const shift: Column = { label: "Shift", read: (row) => row.shiftName ?? "No shift planned" };
const details: readonly Column[] = [
  { label: "Department", read: (row) => row.department }, { label: "Staff number", read: (row) => row.staffNumber },
  { label: "Planned start", read: (row) => clockTime(row.plannedStart, row.date) }, { label: "Planned end", read: (row) => clockTime(row.plannedEnd, row.date) },
  { label: "Clock in", read: (row) => clockTime(row.clockIn, row.date) }, { label: "Clock out", read: (row) => clockTime(row.clockOut, row.date) },
  { label: "Time entered by HR", read: (row) => row.corrected ? "Yes" : null },
];
const worked: Column = { label: "Worked hours", read: (row) => row.workedHours };
const missing = (row: AttendanceDay) => row.missingClockIn && row.missingClockOut ? "Clock-in and clock-out" : row.missingClockIn ? "Clock-in" : "Clock-out";
const notUploaded = (rows: AttendanceExceptions["notUploaded"]): ReportSheet[] => rows.length ? [reportSheet("Days with no attendance uploaded", rows, [
  { label: "Date", read: (row) => reportDate(row.date) }, { label: "Shifts planned", read: (row) => row.shiftsPlanned }])] : [];
const warnings = (rows: AttendanceExceptions["notUploaded"]): string[] => {
  const planned = rows.filter((row) => row.shiftsPlanned > 0).length;
  return planned ? [`No attendance was uploaded for ${planned} ${planned === 1 ? "day" : "days"} with planned shifts. Nobody is counted as absent on those days.`] : [];
};
export const attendanceExceptionsOutput = (report: AttendanceExceptions): ReportOutput => ({ warnings: warnings(report.notUploaded), sheets: [
  reportSheet("Late arrivals and early departures", report.lateOrEarly, [staff, date, shift, { label: "Minutes late", read: (row) => row.lateMinutes }, { label: "Minutes left early", read: (row) => row.leftEarlyMinutes }, ...details]),
  reportSheet("Absent without approved leave", report.absent, [staff, date, shift, ...details.slice(0, 4)]),
  reportSheet("Missing clock-ins and clock-outs", report.missingPunches, [staff, date, shift, { label: "Missing", read: missing }, ...details]),
  reportSheet("Worked outside the planned shift", report.outsideShift, [staff, date, shift, { label: "Minutes before the shift", read: (row) => row.minutesBeforeShift }, { label: "Minutes after the shift", read: (row) => row.minutesAfterShift }, worked, ...details]),
  ...notUploaded(report.notUploaded),
] });
export const attendanceHoursOutput = (report: AttendanceHours): ReportOutput => ({
  warnings: [...warnings(report.notUploaded), ...(report.people.some((row) => row.daysWithMissingPunch > 0) ? ["Days with a missing clock-in or clock-out have no complete hours, so worked hours are too low for those people."] : []),
    "Extra hours are time worked beyond the planned shift. They are not approved overtime."],
  sheets: [
    reportSheet("Hours by person and month", report.people, [
      { label: "Staff", read: (row) => row.staffName }, { label: "Month", read: (row) => month.format(new Date(row.month)) }, { label: "Planned hours", read: (row) => row.plannedHours }, { label: "Worked hours", read: (row) => row.workedHours }, { label: "Extra hours", read: (row) => row.extraHours },
      { label: "Hours without a planned shift", read: (row) => row.hoursWithoutShift }, { label: "Shifts expected", read: (row) => row.shiftsExpected }, { label: "Shifts attended", read: (row) => row.shiftsAttended }, { label: "Days absent", read: (row) => row.daysAbsent },
      { label: "Days late", read: (row) => row.daysLate }, { label: "Days with a missing clock-in or clock-out", read: (row) => row.daysWithMissingPunch }, { label: "Department", read: (row) => row.department }, { label: "Staff number", read: (row) => row.staffNumber }]),
    reportSheet("Planned and worked hours by day", report.days, [staff, date, shift, { label: "Planned hours", read: (row) => row.plannedHours }, worked, { label: "Result", read: (row) => reportEnum(row.status, statuses) }, ...details]),
    ...notUploaded(report.notUploaded),
  ] });
const counts: readonly ReportColumn<AttendanceTrendRow>[] = [
  { label: "Attendance %", read: (row) => row.attendancePercent }, { label: "Shifts expected", read: (row) => row.shiftsExpected }, { label: "Shifts attended", read: (row) => row.shiftsAttended }, { label: "Absent", read: (row) => row.absent },
  { label: "Late", read: (row) => row.late }, { label: "Left early", read: (row) => row.leftEarly }, { label: "Missing clock-in or clock-out", read: (row) => row.missingPunches }];
export const attendanceTrendOutput = (report: AttendanceTrend): ReportOutput => ({ warnings: warnings(report.notUploaded), sheets: [
  reportSheet("Attendance by department and month", report.departments, [{ label: "Department", read: (row) => row.department }, { label: "Month", read: (row) => month.format(new Date(row.period)) }, ...counts]),
  reportSheet("Attendance by day", report.days, [{ label: "Date", read: (row) => reportDate(row.period) }, ...counts]),
  ...notUploaded(report.notUploaded),
] });
