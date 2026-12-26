import { expect, it } from "vitest";
import { departmentAttendanceSheet } from "./attendance-adapters";
import { attendanceExceptionsSchema, attendanceHoursSchema, attendanceTrendSchema } from "../schemas/attendance-analysis";
import { attendanceExceptionsOutput, attendanceHoursOutput, attendanceTrendOutput, clockTime } from "./attendance-analysis-sheets";
const night = {
  date: "2026-03-02T00:00:00Z", staffNumber: "E1", staffName: "Ama Mensah", department: "Tablets", shiftName: "Night", plannedStart: "2026-03-02T19:00:00Z", plannedEnd: "2026-03-03T07:00:00Z",
  clockIn: "2026-03-02T19:20:00Z", clockOut: "2026-03-03T07:00:00Z", status: 0, lateMinutes: 20, leftEarlyMinutes: 0, minutesBeforeShift: 0, minutesAfterShift: 0, plannedHours: 12, workedHours: 11.67, missingClockIn: false, missingClockOut: false,
};
const period = { startDate: "2026-03-02T00:00:00Z", endDate: "2026-03-08T00:00:00Z", notUploaded: [{ date: "2026-03-04T00:00:00Z", shiftsPlanned: 2 }, { date: "2026-03-08T00:00:00Z", shiftsPlanned: 0 }] };
it("shows the site's clock time and names the day when a shift crosses midnight", () => {
  expect(clockTime(night.clockIn, night.date)).toBe("19:20");
  expect(clockTime(night.clockOut, night.date)).toBe("07:00 (3 Mar 2026)");
  expect(clockTime(null, night.date)).toBeNull();
});
it("gives each kind of exception its own table and says which days were never uploaded", () => {
  const output = attendanceExceptionsOutput(attendanceExceptionsSchema.parse({ ...period, lateOrEarly: [night], absent: [], missingPunches: [{ ...night, clockOut: null, missingClockOut: true, status: 1 }], outsideShift: [{ ...night, shiftName: null, plannedStart: null, plannedEnd: null }] }));
  expect(output.sheets.map((sheet) => [sheet.name, sheet.rows.length])).toEqual([["Late arrivals and early departures", 1], ["Absent without approved leave", 0], ["Missing clock-ins and clock-outs", 1], ["Worked outside the planned shift", 1], ["Days with no attendance uploaded", 2]]);
  expect(output.sheets[2]?.rows[0]?.cells[3]).toBe("Clock-out");
  expect(output.sheets[3]?.rows[0]?.cells[2]).toBe("No shift planned");
  expect(output.warnings?.[0]).toContain("1 day with planned shifts");
});
it("warns that missing clock-ins make worked hours too low", () => {
  const person = { staffNumber: "E1", staffName: "Ama Mensah", department: "Tablets", month: "2026-03-01T00:00:00Z", shiftsExpected: 2, shiftsAttended: 2, daysAbsent: 0, daysWithMissingPunch: 1, daysLate: 1, plannedHours: 24, workedHours: 11.67, extraHours: 0, hoursWithoutShift: 0 };
  const output = attendanceHoursOutput(attendanceHoursSchema.parse({ ...period, notUploaded: [], people: [person], days: [night] }));
  expect(output.sheets[0]?.rows[0]?.cells.slice(0, 5)).toEqual(["Ama Mensah", "March 2026", 24, 11.67, 0]);
  expect(output.warnings?.join(" ")).toContain("too low");
});
it("leaves the attendance rate empty when nobody was expected", () => {
  const row = { period: "2026-03-01T00:00:00Z", department: "Tablets", shiftsExpected: 0, shiftsAttended: 0, absent: 0, late: 0, leftEarly: 0, missingPunches: 0, attendancePercent: null };
  expect(attendanceTrendOutput(attendanceTrendSchema.parse({ ...period, departments: [row], days: [] })).sheets[0]?.rows[0]?.cells.slice(0, 3)).toEqual(["Tablets", "March 2026", null]);
});
it("keeps permission, leave and unrecorded staff apart from absence in the department summary", () => {
  const sheet = departmentAttendanceSheet("Attendance", [{ departmentName: "Tablets", permanentPresent: 8, casualPresent: 2, absences: 1, approvedAbsences: 2, approvedLeaves: 3, officialDuties: 1, notRecorded: 4 }]);
  const cell = (label: string) => sheet.rows[0]?.cells[sheet.columns.indexOf(label)];
  expect(["Permanent Present", "Casual Present", "Absent", "Permission", "Leave", "Official Duty", "Not Recorded"].map(cell)).toEqual([8, 2, 1, 2, 3, 1, 4]);
});
