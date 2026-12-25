import type { SelectOption } from "@/shared/forms/form-wizard-types";

/** What a responsible party is asked to do at a step. The position in this list is the backend's number for it. */
const labels = [
  "BMR and BPR requisition or issue", "Stock requisition or issue", "Full return", "Additional stock request or issue",
  "Final packing and partial return", "Transfer finished products", "Dispatch", "ATR", "Raw material reconciliation",
] as const;

export const actionOptions: readonly SelectOption[] = labels.map((label, index) => ({ value: String(index), label }));
/** The analytical test request; the only instruction that can point to analytical raw data. */
export const atrAction = "7";
/** Instructions a person must complete by hand. */
export const mainActions: readonly string[] = ["0", "1", "4", "5", "6", "7", "8"];
/** The BMR's check of the raw materials a stage receives, signed by a receiver and a supervisor. */
export const reconciliationAction = "8";
/** Instructions whose own record finishes the step, so a reconciliation beside them would never be asked for. */
export const finishingActions: readonly string[] = ["0", "1", "4", "5", "7"];

export function actionLabel(action: number | string | null | undefined): string {
  return actionOptions.find((option) => option.value === String(action))?.label ?? "Unknown instruction";
}

const stages = ["Intermediate", "Bulk", "Finished"] as const;
export function ardLabel(stpNumber: string | null | undefined, stage: number | null | undefined): string {
  const name = stpNumber?.trim() || "No STP number";
  const stageName = typeof stage === "number" ? stages[stage] : undefined;
  return stageName ? `${name} (${stageName})` : name;
}

/**
 * Every ATR stage, always: each stage lists the product's analytical raw data for it, and a stage the
 * product has none for yet still appears, greyed out, so the user sees all three when choosing.
 * Records without a recognised stage follow at the end.
 */
export function ardStageOptions(records: readonly { id: string; stage?: number | null | undefined; stpNumber?: string | null | undefined }[]): readonly SelectOption[] {
  const option = (record: (typeof records)[number]) => ({ value: record.id, label: ardLabel(record.stpNumber, record.stage) });
  const staged = stages.flatMap((stageName, stage) => {
    const matches = records.filter((record) => record.stage === stage).map(option);
    return matches.length ? matches : [{ value: `no-ard-stage-${stage}`, label: `${stageName} (no analytical raw data yet)`, disabled: true }];
  });
  const unstaged = records.filter((record) => typeof record.stage !== "number" || !stages[record.stage]).map(option);
  return [...staged, ...unstaged];
}
