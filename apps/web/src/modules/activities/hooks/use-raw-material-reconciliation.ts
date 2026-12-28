import type { Activity, ActivityStep } from "../schemas/activity-schema";
import { isConfirmed, materialRows } from "../lib/raw-material-reconciliation";
import { useStepActionRecords } from "./use-step-action-records";

/** Where each raw material's reconciliation stands on the step, and why the step cannot be completed yet. */
export function useRawMaterialReconciliation(activity: Activity, step: ActivityStep, enabled: boolean) {
  const state = useStepActionRecords({ activityId: activity.id, stepId: step.id, batchId: activity.batch.id, completed: false, enabled });
  if (!enabled) return { kind: "none" as const, wait: null };
  if (state.kind === "loading") return { kind: "loading" as const, wait: "Checking the raw material reconciliation…" };
  if (state.kind !== "ready") return { kind: "error" as const, retry: state.kind === "error" ? state.retry : null, wait: "The raw material reconciliation could not be checked, so this step cannot be completed." };
  const rows = materialRows(state.data.rawMaterialsToReconcile, state.data.rawMaterialReconciliations);
  const confirmed = rows.filter(isConfirmed).length;
  return { kind: "ready" as const, rows,
    wait: rows.length === 0 ? "This batch has no raw materials to reconcile yet. Request and issue them before this step is completed."
      : confirmed === rows.length ? null
      : `${confirmed} of ${rows.length} raw materials confirmed. Reconcile every one, and have a supervisor confirm it, before this step is completed.` };
}
export type RawMaterialReconciliationState = ReturnType<typeof useRawMaterialReconciliation>;
