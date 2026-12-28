import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";
import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";

export const signingRulePermissions = { view: "CanViewStepSigningRules", manage: "CanManageStepSigningRules" } as const;
export const exceptionPermissions = { view: "CanViewStepExceptions", decide: "CanApproveStepException" } as const;

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const named = (fallback: string) => text.transform((value) => value ?? fallback);

export enum SigningMode {
  NotChecked,
  Warn,
  Stop,
}
export const signingRulesSchema = z.object({ mode: z.enum(SigningMode), stopFrom: text, checkShift: z.boolean(), checkTraining: z.boolean(), graceMinutes: z.number().int() });
export type SigningRules = z.output<typeof signingRulesSchema>;

export enum SigningAction {
  Start,
  Complete,
  FinalPacking,
  TransferNote,
  Other,
  RawMaterialReconciliation,
}
const actionLabels = ["Start", "Complete", "Final packing", "Transfer finished goods", "Change status", "Raw material reconciliation"];
export const signingActionLabel = (action: number): string => actionLabels[action] ?? "Sign";

export enum ExceptionStatus {
  Recorded,
  Waiting,
  Approved,
  Rejected,
  Used,
}
export const exceptionStatuses = ["Signed with a reason", "Waiting for a decision", "Approved", "Refused", "Approved and signed"];
export const exceptionsSchema = list(z.object({
  id: z.string(), productionActivityId: z.string(), batchNumber: text, productName: text, stepName: named("Step"), action: z.number().int(), person: named("Unnamed person"),
  problems: named("Not recorded"), reason: named("No reason"), status: z.enum(ExceptionStatus), createdAt: z.string(), decidedBy: text, decidedAt: text, comment: text, isOwn: z.boolean().default(false),
}));
export type StepException = z.output<typeof exceptionsSchema>[number];

/** The server would not take the signature: it wants a reason, or an exception from someone else, or that request is waiting. */
export interface SigningRefusal { needs: "reason" | "exception" | "nothing"; text: string }
const refusals: Readonly<Record<string, SigningRefusal["needs"]>> = {
  "ProductionStep.ReasonNeeded": "reason", "ProductionStep.ExceptionNeeded": "exception", "ProductionStep.ExceptionWaiting": "nothing",
};
export function signingRefusal(error: FetchBaseQueryError | SerializedError | undefined): SigningRefusal | null {
  const needs = refusals[apiErrorCode(error) ?? ""];
  return needs ? { needs, text: apiErrorMessage(error) } : null;
}

interface ExceptionPage { data?: z.input<typeof exceptionsSchema>; pageIndex?: number; totalRecordCount?: number }
const rulesAudit = { Module: "Settings", SubModule: "Batch Step Signing" }, production = { Module: "Production", SubModule: "Step Exceptions" };
const rules = { type: "StepSigningRules", id: "all" } as const, exceptions = { type: "StepExceptions", id: "all" } as const;
export const stepSigningApi = api.injectEndpoints({
  endpoints: (build) => ({
    stepSigningRules: build.query<z.input<typeof signingRulesSchema>, void>({ query: () => ({ url: "/api/v1/step-signing/rules", headers: rulesAudit }), providesTags: [rules] }),
    saveStepSigningRules: build.mutation<void, SigningRules>({ query: (body) => ({ url: "/api/v1/step-signing/rules", method: "PUT", body, headers: rulesAudit }), invalidatesTags: (_result, error) => error ? [] : [rules] }),
    stepExceptions: build.query<ExceptionPage, { page: number; pageSize: number; status?: number }>({ query: (params) => ({ url: "/api/v1/step-signing/exceptions", params, headers: production }), providesTags: [exceptions] }),
    requestStepException: build.mutation<string, { productionActivityStepId: string; action: SigningAction; reason: string }>({ query: (body) => ({ url: "/api/v1/step-signing/exceptions", method: "POST", body, headers: production }), invalidatesTags: (_result, error) => error ? [] : [exceptions] }),
    decideStepException: build.mutation<void, { id: string; decision: "approve" | "reject"; comment: string | null }>({ query: ({ id, decision, comment }) => ({ url: `/api/v1/step-signing/exceptions/${encodeURIComponent(id)}/${decision}`, method: "PUT", body: { comment }, headers: production }), invalidatesTags: (_result, error) => error ? [] : [exceptions] }),
  }),
});
