import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { amount, named, peopleSchema, rowsOf, text } from "./hr-records";

export const leaverPermissions = { view: "CanViewLeavers", add: "CanCreateLeaver", edit: "CanEditLeaver", clear: "CanClearLeaverItem", complete: "CanCompleteLeaver" } as const;
export const checklistPermissions = { view: "CanViewLeaverChecklist", manage: "CanManageLeaverChecklist" } as const;

export enum LeaverStatus {
  Open,
  Completed,
  Cancelled,
}
export const leaverStatuses = ["Leaving", "Left", "Stayed"];
/** The server's order. */
export const leavingReasons = ["Resignation", "Vacated post", "Deceased", "Summary dismissed", "Termination", "Transfer"];

const row = z.object({ id: z.string(), employeeName: named("Unnamed employee"), staffNumber: text, department: text, lastDay: z.string(), status: z.enum(LeaverStatus), items: z.number().int(), cleared: z.number().int() });
const item = z.object({ id: z.string(), name: named("Unnamed line"), department: text, clearedAt: text, clearedBy: text, note: text, isMine: z.boolean(), notApplicable: z.boolean().default(false) });
const details = z.object({
  reason: z.number().int(), noticeDate: z.string(), note: text, leaveLeft: z.number(), leaveDaysToPay: amount, finalPayNote: text, loanLeft: z.number().nullish().transform((value) => value ?? 0), closedBy: text, closedAt: text, cancelReason: text,
});
export const leaversSchema = rowsOf(row);
export const leaverSchema = row.extend({ employeeId: z.string(), designation: text, checklist: rowsOf(item), details: details.nullish().transform((value) => value ?? null) });
export const leaverOptionsSchema = z.object({ people: peopleSchema, noticeDays: z.number().int() });
export const checklistSchema = z.object({ items: rowsOf(z.object({ name: named("Unnamed line"), departmentId: text, department: text })), departments: rowsOf(z.object({ id: z.string(), name: named("Unnamed department") })) });
export type LeaverRow = z.output<typeof row>;
export type Leaver = z.output<typeof leaverSchema>;
export type LeaverItem = Leaver["checklist"][number];
export type LeaverDetails = z.output<typeof details>;
export type LeaverChecklist = z.output<typeof checklistSchema>;

interface LeaverPage { data?: z.input<typeof leaversSchema>; pageIndex?: number; totalRecordCount?: number }
export interface LeaverDates { reason: number; noticeDate: string; lastDay: string; note: string | null }

const desk = { Module: "HR Management", SubModule: "Leavers" }, settings = { Module: "Settings", SubModule: "Leaver Checklist" };
const all = { type: "Leavers", id: "all" } as const, checklist = { type: "Leavers", id: "checklist" } as const;
const root = "/api/v1/leaver", url = (id: string, step = "") => `${root}/${encodeURIComponent(id)}${step}`;
const changed = (_result: unknown, error: unknown) => error ? [] : [all];
export const leaversApi = api.injectEndpoints({
  endpoints: (build) => ({
    leavers: build.query<LeaverPage, { page: number; pageSize: number; searchQuery?: string; status?: LeaverStatus }>({ query: (params) => ({ url: root, params, headers: desk }), providesTags: [all] }),
    leaver: build.query<z.input<typeof leaverSchema>, string>({ query: (id) => ({ url: url(id), headers: desk }), providesTags: [all] }),
    leaverOptions: build.query<z.input<typeof leaverOptionsSchema>, void>({ query: () => ({ url: `${root}/options`, headers: desk }), keepUnusedDataFor: 0 }),
    startLeaver: build.mutation<string, LeaverDates & { employeeId: string }>({ query: (body) => ({ url: root, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    updateLeaver: build.mutation<void, { id: string; body: LeaverDates & { leaveDaysToPay: number | null; finalPayNote: string | null } }>({ query: ({ id, body }) => ({ url: url(id), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    clearLeaverItem: build.mutation<void, { id: string; itemId: string; cleared: boolean; note: string | null }>({ query: ({ id, itemId, ...body }) => ({ url: url(id, `/items/${encodeURIComponent(itemId)}`), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    // Completing makes the employee inactive, so lists of people and contracts change too.
    completeLeaver: build.mutation<void, string>({ query: (id) => ({ url: url(id, "/complete"), method: "PUT", headers: desk }), invalidatesTags: (result, error) => error ? [] : [...changed(result, error), { type: "employee", id: "LIST" }, { type: "EmploymentContracts", id: "all" }] }),
    cancelLeaver: build.mutation<void, { id: string; reason: string }>({ query: ({ id, reason }) => ({ url: url(id, "/cancel"), method: "PUT", body: { reason }, headers: desk }), invalidatesTags: changed }),
    leaverChecklist: build.query<z.input<typeof checklistSchema>, void>({ query: () => ({ url: `${root}/checklist`, headers: settings }), providesTags: [checklist] }),
    saveLeaverChecklist: build.mutation<void, { name: string; departmentId: string | null }[]>({ query: (items) => ({ url: `${root}/checklist`, method: "PUT", body: { items }, headers: settings }), invalidatesTags: (_result, error) => error ? [] : [checklist] }),
  }),
});
