import { api } from "@/shared/api/base-api";
import type { AttendanceUploadResponse } from "./upload-result";
/** Sends an attendance export covering one or more days (`CanSubmitAttendanceReportUpload`). Multipart, which the generated client does not describe correctly. */
export const attendanceUploadApi = api.injectEndpoints({ endpoints: (build) => ({
  uploadAttendanceExport: build.mutation<AttendanceUploadResponse, { file: File }>({
    query: ({ file }) => { const body = new FormData(); body.append("attendance", file, file.name); return { url: "/api/v1/attendance-records/upload", method: "POST", body, headers: { Module: "HR Management", SubModule: "Attendance report upload" } }; },
    invalidatesTags: (_result, error) => error ? [] : [{ type: "attendance-record", id: "LIST" }, { type: "report/hr", id: "LIST" }],
  }),
}) });
