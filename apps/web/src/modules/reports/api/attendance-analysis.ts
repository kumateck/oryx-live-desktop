import { api } from "@/shared/api/base-api";
import type { GetApiV1AttendanceRecordsGeneralSummaryApiArg, GetApiV1AttendanceRecordsGeneralSummaryApiResponse } from "@/shared/api/generated/hr";
import { attendanceExceptionsSchema, attendanceHoursSchema, attendanceTrendSchema, type AttendanceExceptions, type AttendanceHours, type AttendanceTrend } from "../schemas/attendance-analysis";
export interface AttendancePeriod { startDate: string; endDate: string; departmentId?: string; module?: string; subModule?: string }
const request = (report: string) => ({ module, subModule, ...params }: AttendancePeriod) =>
  ({ url: `/api/v1/attendance-records/reports/${report}`, params, headers: { Module: module ?? "Reports", SubModule: subModule ?? "Attendance" } });
/** Attendance set against the roster. Each report has its own key; the server also limits production users to their own department. */
export const attendanceAnalysisApi = api.injectEndpoints({ endpoints: (build) => ({
  /** `date` is newer than the last API export. Without it the server answers for today. */
  readAttendanceSummary: build.query<GetApiV1AttendanceRecordsGeneralSummaryApiResponse, GetApiV1AttendanceRecordsGeneralSummaryApiArg & { date?: string }>({
    query: ({ module, subModule, ...params }) => ({ url: "/api/v1/attendance-records/general-summary", params, headers: { Module: module ?? "Reports", SubModule: subModule ?? "Attendance" } }), providesTags: [{ type: "report/hr", id: "LIST" }] }),
  readAttendanceExceptions: build.query<AttendanceExceptions, AttendancePeriod>({ query: request("exceptions"), transformResponse: (response) => attendanceExceptionsSchema.parse(response), providesTags: [{ type: "report/hr", id: "LIST" }] }),
  readAttendanceHours: build.query<AttendanceHours, AttendancePeriod>({ query: request("hours"), transformResponse: (response) => attendanceHoursSchema.parse(response), providesTags: [{ type: "report/hr", id: "LIST" }] }),
  readAttendanceTrend: build.query<AttendanceTrend, AttendancePeriod>({ query: request("trend"), transformResponse: (response) => attendanceTrendSchema.parse(response), providesTags: [{ type: "report/hr", id: "LIST" }] }),
}) });
