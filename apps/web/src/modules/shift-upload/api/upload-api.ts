import { api } from "@/shared/api/base-api";
import type { RosterResponse } from "@/shared/shifts/roster-result";
export const shiftUploadApi = api.injectEndpoints({
  endpoints: (build) => ({
    uploadShiftWorkbook: build.mutation<RosterResponse, { file: File; departmentId: string; shiftId: string; reason?: string }>({
      query: ({ file, departmentId, shiftId, reason }) => {
        const body = new FormData();
        body.append("file", file, file.name);
        return {
          url: "/api/v1/shift-schedules/assign/import",
          method: "POST",
          params: { departmentId, shiftId, ...(reason ? { reason } : {}) },
          body,
          headers: { Module: "HR Management", SubModule: "Shift Schedule Upload" },
        };
      },
      invalidatesTags: (_r, error, arg) =>
        error
          ? []
          : [
              { type: "shift-schedule", id: arg.shiftId },
              { type: "shift-schedule", id: "LIST" },
              { type: "employee", id: arg.shiftId },
            ],
    }),
  }),
});
