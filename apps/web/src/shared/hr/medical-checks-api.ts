import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { amount, named, peopleSchema, rowsOf, text } from "./hr-records";

export const medicalPermissions = { view: "CanViewMedicalChecks", add: "CanRecordMedicalCheck", edit: "CanEditMedicalCheck", remove: "CanDeleteMedicalCheck" } as const;
export const medicalTypePermissions = { view: "CanViewMedicalCheckTypes", add: "CanCreateMedicalCheckType", edit: "CanEditMedicalCheckType", remove: "CanDeleteMedicalCheckType" } as const;

export enum MedicalResult {
  Fit,
  FitWithLimits,
  NotFit,
}
export enum MedicalDue {
  NeverDone,
  Overdue,
  DueSoon,
}
export const medicalResultLabels = ["Fit for work", "Fit, with limits", "Not fit for their work"] as const;
export const medicalDueLabels = ["Never done", "Overdue", "Due soon"] as const;

const choice = z.object({ id: z.string(), name: named("Unnamed") });
const checkType = choice.extend({ description: text, repeatMonths: amount, reminderDays: z.number().int(), forEveryone: z.boolean(), isActive: z.boolean(), departments: rowsOf(choice), isUsed: z.boolean() });
const person = { employeeId: z.string(), employeeName: named("Unnamed employee"), staffNumber: text, department: text, medicalCheckTypeId: z.string(), checkName: named("Unnamed check"), isMine: z.boolean() };
const check = z.object({ id: z.string(), ...person, checkedOn: z.string(), result: z.enum(MedicalResult), limits: text, provider: text, note: text, nextDueOn: text, recordedBy: text });
const due = z.object({ ...person, state: z.enum(MedicalDue), dueOn: text, lastCheckedOn: text, lastResult: z.enum(MedicalResult).nullish().transform((value) => value ?? null) });
export const checksPageSchema = z.object({ totalRecordCount: z.number().int(), data: rowsOf(check) });
export const duePageSchema = z.object({ totalRecordCount: z.number().int(), data: rowsOf(due) });
export const medicalOptionsSchema = z.object({ people: peopleSchema, types: rowsOf(checkType) });
export const medicalTypesSchema = z.object({ types: rowsOf(checkType), departments: rowsOf(choice) });
export type MedicalCheck = z.output<typeof check>;
export type MedicalDueRow = z.output<typeof due>;
export type MedicalCheckType = z.output<typeof checkType>;

export interface CheckBody { checkedOn: string; result: MedicalResult; limits: string | null; provider: string | null; note: string | null; nextDueOn: string | null }
export interface CheckTypeBody { name: string; description: string | null; repeatMonths: number | null; reminderDays: number; forEveryone: boolean; isActive: boolean; departmentIds: string[] }
interface Listing { page: number; pageSize: number; searchQuery?: string }

const desk = { Module: "HR Management", SubModule: "Medical Checks" }, settings = { Module: "Settings", SubModule: "Medical Check Types" };
const all = { type: "MedicalChecks", id: "all" } as const, types = { type: "MedicalChecks", id: "types" } as const;
const root = "/api/v1/medical-checks", typesRoot = "/api/v1/medical-check-types", at = (base: string, id: string) => `${base}/${encodeURIComponent(id)}`;
// A result decides whether a kind can still be deleted, and a kind decides who is due.
const changed = (_result: unknown, error: unknown) => error ? [] : [all, types];
export const medicalChecksApi = api.injectEndpoints({
  endpoints: (build) => ({
    medicalChecksDue: build.query<z.input<typeof duePageSchema>, Listing & { state?: MedicalDue }>({ query: (params) => ({ url: `${root}/due`, params, headers: desk }), keepUnusedDataFor: 0, providesTags: [all] }),
    medicalChecks: build.query<z.input<typeof checksPageSchema>, Listing & { result?: MedicalResult }>({ query: (params) => ({ url: root, params, headers: desk }), keepUnusedDataFor: 0, providesTags: [all] }),
    medicalCheckOptions: build.query<z.input<typeof medicalOptionsSchema>, void>({ query: () => ({ url: `${root}/options`, headers: desk }), keepUnusedDataFor: 0 }),
    recordMedicalCheck: build.mutation<string, CheckBody & { employeeId: string; medicalCheckTypeId: string }>({ query: (body) => ({ url: root, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    updateMedicalCheck: build.mutation<void, { id: string; body: CheckBody }>({ query: ({ id, body }) => ({ url: at(root, id), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    deleteMedicalCheck: build.mutation<void, string>({ query: (id) => ({ url: at(root, id), method: "DELETE", headers: desk }), invalidatesTags: changed }),
    medicalCheckTypes: build.query<z.input<typeof medicalTypesSchema>, void>({ query: () => ({ url: typesRoot, headers: settings }), providesTags: [types] }),
    saveMedicalCheckType: build.mutation<string | void, { id: string | null; body: CheckTypeBody }>({ query: ({ id, body }) => ({ url: id ? at(typesRoot, id) : typesRoot, method: id ? "PUT" : "POST", body, headers: settings }), invalidatesTags: changed }),
    deleteMedicalCheckType: build.mutation<void, string>({ query: (id) => ({ url: at(typesRoot, id), method: "DELETE", headers: settings }), invalidatesTags: changed }),
  }),
});
