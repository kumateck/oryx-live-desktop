import { z } from "zod";
import type { DomainEntitiesApprovalsCreateApprovalRequest, DomainEntitiesApprovalsCreateApprovalStageRequest } from "@/shared/api/generated/approvals";
import { delaySchema, optionSchema, referenceSchema, settingsPageSchema, timeSpanSchema } from "@/modules/settings-support/forms";
import { readDelay, writeDelay } from "@/modules/settings-support/forms";
import { allowsAlternativeRoles, approvalDocumentLabel, approvalDocuments } from "../lib/documents";

const stageRecord = z.object({ role: referenceSchema.nullish(), user: referenceSchema.nullish(), required: z.boolean(), order: z.number().int().positive() })
  .refine((value) => Boolean(value.role) !== Boolean(value.user), "Each stage must have one role or one user");
type ApprovalStageRecord = z.infer<typeof stageRecord>;
export const approvalRecordSchema = z.object({ id: z.string().min(1), itemType: z.string().min(1), escalationDuration: timeSpanSchema, approvalStages: z.array(stageRecord) })
  .refine((value) => approvalLevels(value.approvalStages).every((level) => level.length === 1
    || (allowsAlternativeRoles(value.itemType)
      && level.every((stage) => stage.role && stage.required === level[0]?.required)
      && new Set(level.map((stage) => stage.role?.id)).size === level.length)), "Invalid approval levels");
export type ApprovalConfiguration = z.infer<typeof approvalRecordSchema>;
export function approvalLevels(stages: readonly ApprovalStageRecord[]): ApprovalStageRecord[][] {
  const grouped = new Map<number, ApprovalStageRecord[]>();
  for (const stage of [...stages].sort((a, b) => a.order - b.order)) {
    const level = grouped.get(stage.order);
    if (level) level.push(stage);
    else grouped.set(stage.order, [stage]);
  }
  return [...grouped.values()];
}
/** A repair draft may retain empty assignments and invalid orders, but never discard an ambiguous assignee. */
export const approvalRepairRecordSchema = z.object({ id: z.string().min(1), itemType: z.string().min(1), escalationDuration: timeSpanSchema,
  approvalStages: z.array(z.object({ role: referenceSchema.nullish(), user: referenceSchema.nullish(), required: z.boolean(), order: z.number().int() })
    .refine((stage) => !(stage.role && stage.user), "An ambiguous approver must be reviewed before editing")) });
export const approvalsPageSchema = settingsPageSchema(approvalRecordSchema);
/** The page as sent, each workflow still unchecked, so that one malformed workflow does not hide the others. */
export const approvalsListSchema = settingsPageSchema(z.looseObject({ itemType: z.string().nullish() }));
export function readApprovalRows(rows: readonly z.infer<typeof approvalsListSchema>["data"][number][]): { rows: ApprovalConfiguration[]; unreadable: string[]; repairable: { id: string; itemType: string }[] } {
  const read: ApprovalConfiguration[] = [];
  const unreadable: string[] = [];
  const repairable: { id: string; itemType: string }[] = [];
  for (const row of rows) {
    const parsed = approvalRecordSchema.safeParse(row);
    if (parsed.success) read.push(parsed.data);
    else {
      unreadable.push(row.itemType ? approvalDocumentLabel(row.itemType) : "Unnamed document");
      const draft = approvalRepairRecordSchema.safeParse(row);
      if (draft.success) repairable.push({ id: draft.data.id, itemType: draft.data.itemType });
    }
  }
  return { rows: read, unreadable, repairable };
}
const stageSchema = z.object({ type: z.enum(["Role", "User"]), role: optionSchema.nullable(), user: optionSchema.nullable(), alternativeRoles: z.array(optionSchema).optional(), required: z.boolean() })
  .superRefine((value, context) => {
    const name = value.type === "Role" ? "role" : "user";
    if (!value[name]) context.addIssue({ code: "custom", path: [name], message: `Choose a ${name}` });
    const alternatives = value.alternativeRoles ?? [];
    if (value.type === "Role" && (alternatives.some((role) => role.value === value.role?.value)
      || new Set(alternatives.map((role) => role.value)).size !== alternatives.length)) {
      context.addIssue({ code: "custom", path: ["alternativeRoles"], message: "Choose distinct roles for this level." });
    }
  });
export const approvalFormSchema = z.object({ document: optionSchema.nullable(), delay: delaySchema, stages: z.array(stageSchema).min(1, "Add at least one approval stage") })
  .superRefine((value, context) => {
    if (!value.document) context.addIssue({ code: "custom", path: ["document"], message: "Choose an approval document" });
    if (!allowsAlternativeRoles(value.document?.value)) {
      value.stages.forEach((stage, index) => {
        if (stage.type === "Role" && stage.alternativeRoles?.length) {
          context.addIssue({ code: "custom", path: ["stages", index, "alternativeRoles"], message: "Remove the alternative roles to use this document type." });
        }
      });
    }
    if (value.stages.length > 0 && !value.stages.some((stage) => stage.required)) {
      context.addIssue({ code: "custom", path: ["stages"], message: "Mark at least one approval stage as required." });
    }
  });
export type ApprovalValues = z.infer<typeof approvalFormSchema>;
export const newApprovalStage = (): ApprovalValues["stages"][number] => ({ type: "Role", role: null, user: null, alternativeRoles: [], required: true });
export function approvalDefaults(record?: ApprovalConfiguration, document?: string | null): ApprovalValues {
  const stages = record?.approvalStages ?? [];
  const levels = record && allowsAlternativeRoles(record.itemType) && approvalRecordSchema.safeParse(record).success
    ? approvalLevels(stages) : [...stages].sort((a, b) => a.order - b.order).map((stage) => [stage]);
  const roleOption = (role: NonNullable<ApprovalStageRecord["role"]>) =>
    ({ value: role.id, label: role.name || "Unnamed role" });
  return {
    document: record ? { value: record.itemType, label: approvalDocumentLabel(record.itemType) } : approvalDocuments.find((option) => option.value === document) ?? null,
    delay: (record && readDelay(record.escalationDuration)) || { days: 0, hours: 0, minutes: 0, seconds: "0" },
    stages: record ? levels.flatMap(([stage, ...alternatives]) => stage ? [{
      type: stage.role || !stage.user ? "Role" : "User",
      role: stage.role ? roleOption(stage.role) : null,
      user: stage.user ? { value: stage.user.id, label: stage.user.name || "Unnamed user" } : null,
      alternativeRoles: alternatives.flatMap(({ role }) => role ? [roleOption(role)] : []),
      required: stage.required,
    }] : []) : [newApprovalStage()],
  };
}
export function approvalPayload(values: ApprovalValues): DomainEntitiesApprovalsCreateApprovalRequest {
  const validated = approvalFormSchema.parse(values);
  if (!validated.document) throw new Error("Choose an approval document");
  return { itemType: validated.document.value, escalationDuration: writeDelay(validated.delay),
    approvalStages: validated.stages.flatMap<DomainEntitiesApprovalsCreateApprovalStageRequest>((stage, index) => {
      const level = { required: stage.required, order: index + 1 };
      if (stage.type === "User") return [{ ...level, userId: stage.user?.value ?? null }];
      return [stage.role, ...(stage.alternativeRoles ?? [])].map((role) => ({ ...level, roleId: role?.value ?? null }));
    }),
  };
}
