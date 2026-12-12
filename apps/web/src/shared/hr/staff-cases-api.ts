import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { named, peopleSchema, rowsOf, text } from "./hr-records";

export const staffCasePermissions = { view: "CanViewStaffCases", add: "CanCreateStaffCase", edit: "CanEditStaffCase", decide: "CanDecideStaffCase" } as const;

export enum CaseKind {
  Discipline,
  Grievance,
}
export const caseKinds = ["Discipline", "Grievance"];
export enum CaseStatus {
  Open,
  HearingPlanned,
  Decided,
  Appealed,
  Closed,
}
export const caseStatuses = ["Open", "Hearing planned", "Decided", "Appealed", "Closed"];
export enum CaseOutcome {
  NoAction,
  VerbalWarning,
  WrittenWarning,
  FinalWarning,
  Suspension,
  Dismissal,
  GrievanceUpheld,
  GrievancePartlyUpheld,
  GrievanceNotUpheld,
}
export const caseOutcomes = ["No action", "Verbal warning", "Written warning", "Final written warning", "Suspension", "Dismissal", "Grievance upheld", "Grievance partly upheld", "Grievance not upheld"];
export enum AppealOutcome {
  DecisionStands,
  DecisionWithdrawn,
}
export const appealOutcomes = ["The decision stands", "The decision is withdrawn"];
/** Warnings and suspensions count until a last day. */
export const countsUntil = (outcome: CaseOutcome) => outcome >= CaseOutcome.VerbalWarning && outcome <= CaseOutcome.Suspension;

const row = z.object({
  id: z.string(), kind: z.enum(CaseKind), employeeName: named("Unnamed employee"), staffNumber: text, department: text, title: named("Untitled case"), status: z.enum(CaseStatus),
  outcome: z.enum(CaseOutcome).nullish().transform((value) => value ?? null), happenedOn: z.string(), hearingAt: text,
});
export const staffCasesSchema = rowsOf(row);
export const staffCaseSchema = row.extend({
  employeeId: z.string(), details: text, hearingPlace: text, openedBy: text, createdAt: z.string(), outcomeReason: text, outcomeFrom: text, outcomeUntil: text, decidedBy: text, decidedAt: text, decidedByMe: z.boolean(),
  appealReason: text, appealedAt: text, appealOutcome: z.enum(AppealOutcome).nullish().transform((value) => value ?? null), appealAnswer: text, appealDecidedBy: text, appealDecidedAt: text,
  notes: rowsOf(z.object({ id: z.string(), text, by: text, createdAt: z.string() })),
});
export type StaffCaseRow = z.output<typeof row>;
export type StaffCase = z.output<typeof staffCaseSchema>;
interface CasePage { data?: z.input<typeof staffCasesSchema>; pageIndex?: number; totalRecordCount?: number }
export interface CaseBody { kind: CaseKind; employeeId: string; title: string; details: string; happenedOn: string }

const desk = { Module: "HR Management", SubModule: "Staff Cases" };
const all = { type: "StaffCases", id: "all" } as const;
const root = "/api/v1/staff-case", url = (id: string, step = "") => `${root}/${encodeURIComponent(id)}${step}`;
const changed = (_result: unknown, error: unknown) => error ? [] : [all];
// A warning or suspension shows on the employee record.
const decided = (_result: unknown, error: unknown) => error ? [] : [all, { type: "employee" as const, id: "LIST" }];
export const staffCasesApi = api.injectEndpoints({
  endpoints: (build) => ({
    staffCases: build.query<CasePage, { page: number; pageSize: number; searchQuery?: string; kind?: CaseKind }>({ query: (params) => ({ url: root, params, headers: desk }), providesTags: [all] }),
    staffCase: build.query<z.input<typeof staffCaseSchema>, string>({ query: (id) => ({ url: url(id), headers: desk }), providesTags: [all] }),
    staffCasePeople: build.query<z.input<typeof peopleSchema>, void>({ query: () => ({ url: `${root}/people`, headers: desk }), keepUnusedDataFor: 0 }),
    createStaffCase: build.mutation<string, CaseBody>({ query: (body) => ({ url: root, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    updateStaffCase: build.mutation<void, { id: string; body: CaseBody }>({ query: ({ id, body }) => ({ url: url(id), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    addStaffCaseNote: build.mutation<void, { id: string; text: string }>({ query: ({ id, ...body }) => ({ url: url(id, "/notes"), method: "POST", body, headers: desk }), invalidatesTags: changed }),
    planHearing: build.mutation<void, { id: string; hearingAt: string; place: string | null }>({ query: ({ id, ...body }) => ({ url: url(id, "/hearing"), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    decideStaffCase: build.mutation<void, { id: string; outcome: CaseOutcome; reason: string; from: string | null; until: string | null }>({ query: ({ id, ...body }) => ({ url: url(id, "/decide"), method: "PUT", body, headers: desk }), invalidatesTags: decided }),
    appealStaffCase: build.mutation<void, { id: string; reason: string }>({ query: ({ id, ...body }) => ({ url: url(id, "/appeal"), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    decideAppeal: build.mutation<void, { id: string; outcome: AppealOutcome; answer: string }>({ query: ({ id, ...body }) => ({ url: url(id, "/decide-appeal"), method: "PUT", body, headers: desk }), invalidatesTags: decided }),
    closeStaffCase: build.mutation<void, string>({ query: (id) => ({ url: url(id, "/close"), method: "PUT", headers: desk }), invalidatesTags: changed }),
  }),
});
