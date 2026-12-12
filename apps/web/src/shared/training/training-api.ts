import { z } from "zod";
import { api } from "@/shared/api/base-api";

export const skillPermissions = { view: "CanViewSkills", add: "CanCreateSkill", edit: "CanEditSkill", remove: "CanDeleteSkill" } as const;
export const trainingPermissions = { view: "CanViewTrainingRecords", add: "CanCreateTrainingRecord", withdraw: "CanWithdrawTrainingRecord" } as const;
export const staffingPermissions = { view: "CanViewStaffingNeeds", add: "CanCreateStaffingNeed", edit: "CanEditStaffingNeed", remove: "CanDeleteStaffingNeed" } as const;

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const named = (fallback: string) => text.transform((value) => value ?? fallback);

export const namesSchema = list(z.object({ id: z.string(), name: named("Unnamed") }));
export const skillsSchema = list(z.object({
  id: z.string(), name: named("Unnamed skill"), description: text, validMonths: z.number().int().nullish().transform((value) => value ?? null),
  isSupervisory: z.boolean(), operations: namesSchema, peopleTrained: z.number().int().default(0),
}));
export const skillOptionsSchema = list(z.object({ id: z.string(), name: named("Unnamed skill"), validMonths: z.number().int().nullish().transform((value) => value ?? null) }));
export const traineesSchema = list(z.object({ id: z.string(), name: named("Unnamed employee"), staffNumber: text }));

export enum TrainingState {
  Current,
  EndingSoon,
  Expired,
  Withdrawn,
  Replaced,
}
export const trainingStates = ["Current", "Runs out soon", "Expired", "Withdrawn", "Replaced by later training"];
export const trainingRecordsSchema = list(z.object({
  id: z.string(), name: named("Unnamed employee"), staffNumber: text, departmentName: text, skillName: named("Unnamed skill"), completedOn: z.string(), expiresOn: text,
  trainer: text, note: text, state: z.enum(TrainingState), recordedBy: text, withdrawnReason: text,
}));
export const staffingNeedsSchema = list(z.object({
  id: z.string(), departmentId: z.string(), departmentName: named("Unnamed department"), shiftCategoryId: z.string(), lineName: named("Unnamed line"),
  shiftTypeId: text, shiftName: text, minimumPeople: z.number().int(), minimumSupervisors: z.number().int(),
  skills: list(z.object({ skillId: z.string(), skillName: named("Unnamed skill"), minimumPeople: z.number().int() })),
}));
export type Skill = z.output<typeof skillsSchema>[number];
export type TrainingRecord = z.output<typeof trainingRecordsSchema>[number];
export type StaffingNeed = z.output<typeof staffingNeedsSchema>[number];

export interface SkillBody { name: string; description: string | null; validMonths: number | null; isSupervisory: boolean; operationIds: string[] }
export interface TrainingBody { skillId: string; employeeIds: string[]; completedOn: string; expiresOn: string | null; trainer: string | null; note: string | null }
export interface StaffingNeedBody { departmentId: string; shiftCategoryId: string; shiftTypeId: string | null; minimumPeople: number; minimumSupervisors: number; skills: { skillId: string; minimumPeople: number }[] }
export interface TrainingFilter { page: number; pageSize: number; searchQuery?: string; skillId?: string; departmentId?: string; state?: number }
interface RecordPage { data?: z.input<typeof trainingRecordsSchema>; pageIndex?: number; totalRecordCount?: number }

const training = { Module: "HR Management", SubModule: "Staff Training" }, staffing = { Module: "Settings", SubModule: "Staffing Needs" };
const skills = { type: "Skills", id: "all" } as const, records = { type: "TrainingRecords", id: "all" } as const, needs = { type: "StaffingNeeds", id: "all" } as const;
// Skills, training and needs all change who a roster is short of.
const rosters = { type: "StaffingGaps", id: "all" } as const;
type Tag = typeof skills | typeof records | typeof needs | typeof rosters;
const changes = (...tags: Tag[]) => (_result: unknown, error: unknown) => error ? [] : tags;
const path = (root: string, id: string | null) => id ? `${root}/${encodeURIComponent(id)}` : root;
export const trainingApi = api.injectEndpoints({
  endpoints: (build) => ({
    skills: build.query<z.input<typeof skillsSchema>, void>({ query: () => ({ url: "/api/v1/training/skills", headers: training }), providesTags: [skills, records] }),
    skillOptions: build.query<z.input<typeof skillOptionsSchema>, void>({ query: () => ({ url: "/api/v1/training/skills/options", headers: training }), providesTags: [skills] }),
    skillOperations: build.query<z.input<typeof namesSchema>, void>({ query: () => ({ url: "/api/v1/training/operations", headers: training }) }),
    saveSkill: build.mutation<string | null, { id: string | null; body: SkillBody }>({ query: ({ id, body }) => ({ url: path("/api/v1/training/skills", id), method: id ? "PUT" : "POST", body, headers: training }), invalidatesTags: changes(skills, records, needs, rosters) }),
    deleteSkill: build.mutation<void, string>({ query: (id) => ({ url: path("/api/v1/training/skills", id), method: "DELETE", headers: training }), invalidatesTags: changes(skills) }),
    trainingRecords: build.query<RecordPage, TrainingFilter>({ query: (params) => ({ url: "/api/v1/training/records", params, headers: training }), providesTags: [records] }),
    trainees: build.query<z.input<typeof traineesSchema>, string>({ query: (departmentId) => ({ url: "/api/v1/training/trainees", params: { departmentId }, headers: training }) }),
    recordTraining: build.mutation<void, TrainingBody>({ query: (body) => ({ url: "/api/v1/training/records", method: "POST", body, headers: training }), invalidatesTags: changes(records, rosters) }),
    withdrawTraining: build.mutation<void, { id: string; reason: string }>({ query: ({ id, reason }) => ({ url: `${path("/api/v1/training/records", id)}/withdraw`, method: "PUT", body: { reason }, headers: training }), invalidatesTags: changes(records, rosters) }),
    staffingNeeds: build.query<z.input<typeof staffingNeedsSchema>, void>({ query: () => ({ url: "/api/v1/staffing-needs", headers: staffing }), providesTags: [needs] }),
    saveStaffingNeed: build.mutation<string | null, { id: string | null; body: StaffingNeedBody }>({ query: ({ id, body }) => ({ url: path("/api/v1/staffing-needs", id), method: id ? "PUT" : "POST", body, headers: staffing }), invalidatesTags: changes(needs, rosters) }),
    deleteStaffingNeed: build.mutation<void, string>({ query: (id) => ({ url: path("/api/v1/staffing-needs", id), method: "DELETE", headers: staffing }), invalidatesTags: changes(needs, rosters) }),
  }),
});
