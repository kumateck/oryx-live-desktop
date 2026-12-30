import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { named, rowsOf, text } from "@/shared/hr/hr-records";

export const contractPermissions = { view: "CanViewEmploymentContracts", add: "CanCreateEmploymentContract", edit: "CanEditEmploymentContract", confirm: "CanConfirmProbation" } as const;
export const employmentRulePermissions = { view: "CanViewEmploymentRules", manage: "CanManageEmploymentRules" } as const;

export enum ContractKind {
  Permanent,
  FixedTerm,
  Temporary,
}
export const contractKinds = ["Permanent", "Fixed term", "Casual or temporary"];
export enum ContractAttention {
  None,
  NoContract,
  ContractEnding,
  ContractOver,
  ProbationEnding,
  ProbationOver,
  TemporaryLimit,
}
export const contractAttentions = ["", "No contract recorded", "Contract ends", "Contract ended", "Probation ends", "Probation ended", "Reaches the limit for temporary work"];

const row = z.object({
  employeeId: z.string(), employeeName: named("Unnamed employee"), staffNumber: text, department: text, designation: text, kind: z.enum(ContractKind).nullish().transform((value) => value ?? null),
  startDate: text, endDate: text, probationEndDate: text, confirmedOn: text, attention: z.enum(ContractAttention), attentionDate: text,
});
const contract = z.object({ id: z.string(), kind: z.enum(ContractKind), startDate: z.string(), endDate: text, probationEndDate: text, confirmedOn: text, confirmedBy: text, closedOn: text, note: text });
export const employmentRulesSchema = z.object({
  probationMonths: z.number().int(), fixedTermMonths: z.number().int(), temporaryMonths: z.number().int(), temporaryLimitMonths: z.number().int(), reminderDays: z.number().int(), noticeDays: z.number().int(),
});
export const contractsSchema = rowsOf(row);
export const contractFileSchema = row.extend({
  dateEmployed: z.string(), status: z.number().int(), rules: employmentRulesSchema, contracts: rowsOf(contract),
  history: rowsOf(z.object({ id: z.string(), date: z.string(), what: named("Change"), from: text, to: text, recordedBy: text })),
});
export type ContractRow = z.output<typeof row>;
export type ContractFile = z.output<typeof contractFileSchema>;
export type Contract = z.output<typeof contract>;
export type EmploymentRules = z.output<typeof employmentRulesSchema>;
export interface ContractBody { employeeId: string; kind: ContractKind; startDate: string; endDate: string | null; probationEndDate: string | null; note: string | null }
interface ContractPage { data?: z.input<typeof contractsSchema>; pageIndex?: number; totalRecordCount?: number }

const desk = { Module: "HR Management", SubModule: "Employment Contracts" }, settings = { Module: "Settings", SubModule: "Employment Rules" };
const all = { type: "EmploymentContracts", id: "all" } as const, rules = { type: "EmploymentContracts", id: "rules" } as const;
const root = "/api/v1/employment-contract", url = (id: string, step = "") => `${root}/${encodeURIComponent(id)}${step}`;
// The employee record shows the type of employment, which follows the contract.
const changed = (_result: unknown, error: unknown) => error ? [] : [all, { type: "employee" as const, id: "LIST" }];
export const contractsApi = api.injectEndpoints({
  endpoints: (build) => ({
    employmentContracts: build.query<ContractPage, { page: number; pageSize: number; searchQuery?: string; attentionOnly?: boolean; hasContract?: boolean }>({ query: (params) => ({ url: root, params, headers: desk }), providesTags: [all] }),
    employmentFile: build.query<z.input<typeof contractFileSchema>, string>({ query: (id) => ({ url: `${root}/employee/${encodeURIComponent(id)}`, headers: desk }), providesTags: [all] }),
    createContract: build.mutation<string, ContractBody>({ query: (body) => ({ url: root, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    updateContract: build.mutation<void, { id: string; body: ContractBody }>({ query: ({ id, body }) => ({ url: url(id), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    confirmProbation: build.mutation<void, { id: string; date: string }>({ query: ({ id, date }) => ({ url: url(id, "/confirm"), method: "PUT", body: { date }, headers: desk }), invalidatesTags: changed }),
    extendProbation: build.mutation<void, { id: string; probationEndDate: string; reason: string }>({ query: ({ id, ...body }) => ({ url: url(id, "/extend-probation"), method: "PUT", body, headers: desk }), invalidatesTags: changed }),
    employmentRules: build.query<z.input<typeof employmentRulesSchema>, void>({ query: () => ({ url: `${root}/rules`, headers: settings }), providesTags: [rules] }),
    saveEmploymentRules: build.mutation<void, EmploymentRules>({ query: (body) => ({ url: `${root}/rules`, method: "PUT", body, headers: settings }), invalidatesTags: (_result, error) => error ? [] : [all, rules] }),
  }),
});
