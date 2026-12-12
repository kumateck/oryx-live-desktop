import { z } from "zod";
import { api } from "@/shared/api/base-api";
import type { RosterResponse } from "./roster-result";

export const crewPermissions = { view: "CanViewShiftCrews", add: "CanCreateShiftCrew", edit: "CanEditShiftCrew", remove: "CanDeleteShiftCrew" } as const;
export const patternPermissions = { view: "CanViewShiftPatterns", add: "CanCreateShiftPattern", edit: "CanEditShiftPattern", remove: "CanDeleteShiftPattern" } as const;

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
export const crewsSchema = list(z.object({
  id: z.string(), name: text.transform((value) => value ?? "Unnamed crew"), departmentId: z.string(), departmentName: text.transform((value) => value ?? "Unnamed department"),
  members: list(z.object({ employeeId: z.string(), name: text.transform((value) => value ?? "Unnamed employee"), staffNumber: text, canBeRostered: z.boolean().default(true) })),
}));
export const candidatesSchema = list(z.object({ employeeId: z.string(), name: text.transform((value) => value ?? "Unnamed employee"), staffNumber: text, shiftCrewId: text, shiftCrewName: text }));
export const patternsSchema = list(z.object({
  id: z.string(), name: text.transform((value) => value ?? "Unnamed pattern"), averageWeeklyHours: z.number().default(0), problem: text, warnings: list(z.string()),
  days: list(z.object({ position: z.number().int(), shiftTypeId: text, shiftName: text })).transform((days) => [...days].sort((a, b) => a.position - b.position)),
}));
export type ShiftCrew = z.output<typeof crewsSchema>[number];
export type ShiftPattern = z.output<typeof patternsSchema>[number];
export type PatternDay = ShiftPattern["days"][number];

export interface CrewBody { name: string; departmentId: string; employeeIds: string[] }
/** One entry for each day of the cycle; null is a day off. */
export interface PatternBody { name: string; days: (string | null)[] }
export interface RosterCrewsBody { shiftPatternId: string; shiftCategoryId: string; patternStartDate: string; crews: { shiftCrewId: string; startsOnDay: number }[]; replaceExisting: boolean; reason?: string }

const headers = (subModule: string) => ({ Module: "HR Management", SubModule: subModule });
const crewHeaders = headers("Shift Crews"), patternHeaders = headers("Shift Patterns");
const crews = { type: "ShiftCrews", id: "all" } as const, patterns = { type: "ShiftPatterns", id: "all" } as const;
export const crewApi = api.injectEndpoints({
  endpoints: (build) => ({
    shiftCrews: build.query<z.input<typeof crewsSchema>, { departmentId?: string }>({ query: (params) => ({ url: "/api/v1/shift-crews", params, headers: crewHeaders }), providesTags: [crews] }),
    shiftCrewCandidates: build.query<z.input<typeof candidatesSchema>, string>({ query: (departmentId) => ({ url: "/api/v1/shift-crews/candidates", params: { departmentId }, headers: crewHeaders }), providesTags: [crews] }),
    saveShiftCrew: build.mutation<string | null, { id: string | null; body: CrewBody }>({
      query: ({ id, body }) => ({ url: id ? `/api/v1/shift-crews/${encodeURIComponent(id)}` : "/api/v1/shift-crews", method: id ? "PUT" : "POST", body, headers: crewHeaders }),
      invalidatesTags: (_result, error) => error ? [] : [crews],
    }),
    deleteShiftCrew: build.mutation<void, string>({ query: (id) => ({ url: `/api/v1/shift-crews/${encodeURIComponent(id)}`, method: "DELETE", headers: crewHeaders }), invalidatesTags: (_result, error) => error ? [] : [crews] }),
    shiftPatterns: build.query<z.input<typeof patternsSchema>, void>({ query: () => ({ url: "/api/v1/shift-patterns", headers: patternHeaders }), providesTags: [patterns] }),
    saveShiftPattern: build.mutation<string | null, { id: string | null; body: PatternBody }>({
      query: ({ id, body }) => ({ url: id ? `/api/v1/shift-patterns/${encodeURIComponent(id)}` : "/api/v1/shift-patterns", method: id ? "PUT" : "POST", body, headers: patternHeaders }),
      invalidatesTags: (_result, error) => error ? [] : [patterns],
    }),
    deleteShiftPattern: build.mutation<void, string>({ query: (id) => ({ url: `/api/v1/shift-patterns/${encodeURIComponent(id)}`, method: "DELETE", headers: patternHeaders }), invalidatesTags: (_result, error) => error ? [] : [patterns] }),
    rosterCrews: build.mutation<RosterResponse, { scheduleId: string; body: RosterCrewsBody }>({
      query: ({ scheduleId, body }) => ({ url: `/api/v1/shift-schedules/${encodeURIComponent(scheduleId)}/roster-crews`, method: "POST", body, headers: headers("Shift Planning") }),
      invalidatesTags: (_result, error, { scheduleId }) => error ? [] : [{ type: "shift-schedule", id: scheduleId }, { type: "shift-schedule", id: "LIST" }, { type: "employee", id: scheduleId }],
    }),
  }),
});
