import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { RosterStatus } from "./contracts";

export const rosterPermissions = { submit: "CanSubmitShiftRoster", approve: "CanApproveShiftRoster", changePublished: "CanChangePublishedShiftRoster" } as const;
export const rosterRulePermissions = { view: "CanViewShiftRosterRules", manage: "CanManageShiftRosterRules" } as const;

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const named = (fallback: string) => text.transform((value) => value ?? fallback);

export enum SwapRule {
  StaffAsk,
  SupervisorOnly,
  NotAllowed,
}
export const rosterEvents = ["Shifts planned", "Submitted", "Withdrawn", "Returned", "Published", "Changed", "Swapped", "Cancelled"];
export const rosterStateSchema = z.object({
  status: z.enum(RosterStatus), version: z.number().int(), approvalRequired: z.boolean(), publishBy: z.string(), approvalBlock: text,
  conflicts: list(z.object({ employeeId: z.string(), name: named("Unnamed employee"), reason: z.string() })),
  holidaysRostered: list(z.string()),
  gaps: list(z.object({ lineName: named("Unnamed line"), shiftName: named("Shift"), reason: z.string(), days: list(z.string()) })),
  stopShortRosters: z.boolean().default(false),
  history: list(z.object({
    id: z.string(), kind: z.number().int(), version: z.number().int(), by: text, at: z.string(), reason: text, shiftsAdded: z.number().int(), shiftsRemoved: z.number().int(),
    changes: list(z.object({ name: named("Unnamed employee"), scheduleDate: z.string(), shiftName: named("Shift"), added: z.boolean() })),
  })),
});
export type RosterState = z.output<typeof rosterStateSchema>;
export const rosterRulesSchema = z.object({ approvalRequired: z.boolean(), noticeDays: z.number().int(), swaps: z.enum(SwapRule), stopShortRosters: z.boolean().default(false) });
export type RosterRules = z.output<typeof rosterRulesSchema>;
export type RosterStep = "submit" | "withdraw" | "approve" | "return";

const planning = { Module: "HR Management", SubModule: "Shift Planning" }, rules = { Module: "Settings", SubModule: "Shift Roster Rules" };
const schedule = (id: string) => [{ type: "shift-schedule" as const, id }, { type: "shift-schedule" as const, id: "LIST" }, { type: "ShiftSchedules" as const, id: "all" }];
const ruleTag = { type: "ShiftRosterRules", id: "all" } as const;
export const rosterApi = api.injectEndpoints({
  endpoints: (build) => ({
    shiftRoster: build.query<z.input<typeof rosterStateSchema>, string>({ query: (id) => ({ url: `/api/v1/shift-schedules/${encodeURIComponent(id)}/roster`, headers: planning }), providesTags: (_result, _error, id) => [{ type: "shift-schedule", id }, ruleTag, { type: "StaffingGaps", id: "all" }] }),
    moveShiftRoster: build.mutation<void, { id: string; step: RosterStep; reason?: string }>({
      query: ({ id, step, reason }) => ({ url: `/api/v1/shift-schedules/${encodeURIComponent(id)}/roster/${step}`, method: "POST", ...(step === "withdraw" ? {} : { body: { reason: reason ?? null } }), headers: planning }),
      invalidatesTags: (_result, error, { id }) => error ? [] : schedule(id),
    }),
    cancelPublishedSchedule: build.mutation<void, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/api/v1/shift-schedules/${encodeURIComponent(id)}`, method: "DELETE", params: { reason }, headers: { Module: "Settings", SubModule: "Shift Schedule" } }),
      invalidatesTags: (_result, error, { id }) => error ? [] : schedule(id),
    }),
    shiftRosterRules: build.query<z.input<typeof rosterRulesSchema>, void>({ query: () => ({ url: "/api/v1/shift-roster-rules", headers: rules }), providesTags: [ruleTag] }),
    saveShiftRosterRules: build.mutation<void, RosterRules>({ query: (body) => ({ url: "/api/v1/shift-roster-rules", method: "PUT", body, headers: rules }), invalidatesTags: (_result, error) => error ? [] : [ruleTag] }),
  }),
});
