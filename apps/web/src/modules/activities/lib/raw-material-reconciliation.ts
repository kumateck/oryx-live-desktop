import type { SelectOption } from "@/shared/forms/form-wizard-types";
import type { ActivityStep } from "../schemas/activity-schema";
import type { ReconciliationFormValues } from "../schemas/raw-material-reconciliation-schema";
import type { ReconciliationMaterial, ReconciliationRecord } from "../schemas/step-records-schema";

/** The backend's numbers. */
export const reconciliationStatus = { awaitingSupervisor: 0, confirmed: 1, sentBack: 2 } as const;
const labels = ["Awaiting supervisor", "Confirmed", "Sent back"] as const;
export const reconciliationStatusLabel = (status: number) => labels[status] ?? "Unknown";

/** A raw material on the step, with its record that stands now or, when there is none, the last one sent back. */
export interface ReconciliationRow {
  key: string; name: string; code: string | null; quantity: number; unit: string | null;
  issued: boolean; record: ReconciliationRecord | null;
}
const recordRow = (record: ReconciliationRecord): ReconciliationRow =>
  ({ key: record.id, name: record.material?.name ?? "Unnamed material", code: record.material?.code ?? null, quantity: record.quantity, unit: record.unit ?? null, issued: true, record });
/** Everything recorded, sent-back records included. */
export const recordedRows = (records: readonly ReconciliationRecord[]) => records.map(recordRow);
export function materialRows(materials: readonly ReconciliationMaterial[], records: readonly ReconciliationRecord[]): ReconciliationRow[] {
  return materials.map((item) => {
    const own = records.filter((record) => record.material?.id === item.material.id);
    return { key: item.material.id, name: item.material.name ?? "Unnamed material", code: item.material.code ?? null, quantity: item.quantity, unit: item.unit ?? null, issued: item.issued,
      record: own.find((record) => record.status !== reconciliationStatus.sentBack) ?? own.at(-1) ?? null };
  });
}
export const checksPassed = (record: ReconciliationRecord) => record.weightCheckOk !== false && record.labelCheckOk && record.documentationCheckOk;
/** Issued, and not recorded yet or sent back. */
export const needsRecording = (row: ReconciliationRow) => row.issued && (!row.record || row.record.status === reconciliationStatus.sentBack);
export const isWaiting = (row: ReconciliationRow) => row.record?.status === reconciliationStatus.awaitingSupervisor;
export const isConfirmed = (row: ReconciliationRow) => row.record?.status === reconciliationStatus.confirmed;
/** Whoever received the material never signs for it as supervisor. */
export const receivedBy = (row: ReconciliationRow, userId: string | null) => Boolean(userId && row.record?.receivedBy?.id === userId);

/** The materials go to this step or a later one of the same batch. */
export const receivingStages = (steps: readonly ActivityStep[], step: ActivityStep): SelectOption[] =>
  steps.filter((other) => other.order >= step.order).map((other) => ({ value: other.id, label: other.name }));

export function reconciliationRequest(values: ReconciliationFormValues, signingReason?: string) {
  return {
    transferToStepId: values.transferTo.value, ...(signingReason ? { signingReason } : {}),
    materials: values.materials.flatMap((line) => line.containers && line.weight && line.label && line.documentation ? [{
      materialId: line.materialId, numberOfContainers: line.containers, weightCheckOk: line.weight.value === "none" ? null : line.weight.value === "yes",
      labelCheckOk: line.label.value === "yes", documentationCheckOk: line.documentation.value === "yes", remarks: line.remarks || null,
    }] : []),
  };
}
