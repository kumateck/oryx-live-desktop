import { api } from "@/shared/api/base-api";
import { hrApi } from "@/shared/api/generated/hr";
import type { RosterResponse } from "@/shared/shifts/roster-result";
import type { AssignBody, ChangeBody, SwapBody } from "../schemas/contracts";
export { hrApi };
const headers = { Module: "HR Management", SubModule: "Shift Planning" };
export const shiftCommandApi = api.injectEndpoints({
  endpoints: (build) => ({
    assignPlannedShift: build.mutation<RosterResponse, AssignBody>({
      query: (body) => ({ url: "/api/v1/shift-schedules/assign", method: "POST", body, headers }),
      invalidatesTags: (_r, error, arg) =>
        error
          ? []
          : [
              { type: "shift-schedule", id: arg.shiftScheduleId },
              { type: "shift-schedule", id: "LIST" },
              { type: "employee", id: arg.shiftScheduleId },
            ],
    }),
    changePlannedShift: build.mutation<RosterResponse, { id: string; body: ChangeBody }>({
      query: ({ id, body }) => ({ url: `/api/v1/shift-schedules/${encodeURIComponent(id)}/update-schedule`, method: "PUT", body, headers }),
      invalidatesTags: (_r, error, arg) =>
        error
          ? []
          : [
              { type: "shift-schedule", id: arg.id },
              { type: "shift-schedule", id: "LIST" },
              { type: "employee", id: arg.id },
            ],
    }),
    swapPlannedShift: build.mutation<void, SwapBody>({
      query: (body) => ({ url: "/api/v1/shift-schedules/swap", method: "POST", body, headers }),
      invalidatesTags: (_r, error, arg) =>
        error
          ? []
          : [
              { type: "shift-schedule", id: arg.shiftScheduleId },
              { type: "employee", id: arg.shiftScheduleId },
            ],
    }),
  }),
});
