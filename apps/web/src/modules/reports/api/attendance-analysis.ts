import { api } from "@/shared/api/base-api";
import { attendanceExceptionsSchema, attendanceHoursSchema, attendanceTrendSchema, type AttendanceExceptions, type AttendanceHours, type AttendanceTrend } from "../schemas/attendance-analysis";
export interface AttendancePeriod { startDate: string; endDate: string; departmentId?: string; module?: string; subModule?: string }
const request = (report: string) => ({ module, subModule, ...params }: AttendancePeriod) =>
  ({ url: `/api/v1/attendance-records/reports/${report}`, params, headers: { Module: module ?? "Reports", SubModule: subModule ?? "Attendance" } });
/** Attendance set against the roster. Each report has its own key; the server also limits production users to their own department. */
export const attendanceAnalysisApi = api.injectEndpoints({ endpoints: (build) => ({
  readAttendanceExceptions: build.query<AttendanceExceptions, AttendancePeriod>({ query: request("exceptions"), transformResponse: (response) => attendanceExceptionsSchema.parse(response), providesTags: [{ type: "report/hr", id: "LIST" }] }),
  readAttendanceHours: build.query<AttendanceHours, AttendancePeriod>({ query: request("hours"), transformResponse: (response) => attendanceHoursSchema.parse(response), providesTags: [{ type: "report/hr", id: "LIST" }] }),
  readAttendanceTrend: build.query<AttendanceTrend, AttendancePeriod>({ query: request("trend"), transformResponse: (response) => attendanceTrendSchema.parse(response), providesTags: [{ type: "report/hr", id: "LIST" }] }),
}) });
