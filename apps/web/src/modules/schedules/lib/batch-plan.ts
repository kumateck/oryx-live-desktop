import type { DomainEntitiesProductionSchedulesScheduleBatchPlanLineDto as PlanLine } from "@/shared/api/generated/production";
import type { ScheduleLineValues } from "../schemas/schedule-schema";
import { batchSizes, halfBatch } from "./schedule-products";

/**
 * What the server worked out for one line: full batches and, when what is left needs half a batch or less, a half
 * batch after them; or why it could not.
 */
export type BatchPlan = { kind: "planned"; full: number; half: boolean; expectedPacks: number | null } | { kind: "problem"; message: string };

export function readBatchPlan(line: PlanLine | undefined): BatchPlan {
  if (!line) return { kind: "problem", message: "The server did not answer for this product." };
  if (line.problem) return { kind: "problem", message: line.problem };
  const full = typeof line.fullBatches === "number" && line.fullBatches >= 0 ? line.fullBatches : null;
  const half = line.halfBatch === true;
  if (full === null || (full === 0 && !half)) return { kind: "problem", message: "The batches could not be worked out." };
  return { kind: "planned", full, half, expectedPacks: typeof line.expectedPacks === "number" ? line.expectedPacks : null };
}

export function batchPlanText(plan: BatchPlan, packs: number): string {
  if (plan.kind === "problem") return plan.message;
  const parts = [plan.full > 0 ? `${plan.full.toLocaleString()} full ${plan.full === 1 ? "batch" : "batches"}` : null, plan.half ? "a half batch" : null].filter(Boolean).join(" and ");
  const made = plan.expectedPacks === null ? "" : `, expected to give about ${plan.expectedPacks.toLocaleString()} packs`;
  return `${parts} for ${packs.toLocaleString()} packs${made}.`;
}

const half = batchSizes.find((size) => size.value === halfBatch) ?? batchSizes[1];

/** The schedule lines a plan gives: the full batches on one line, and the half batch on a line of its own. */
export function plannedLines(base: Pick<ScheduleLineValues, "product" | "packing" | "market">, plan: BatchPlan, packs: number | null): ScheduleLineValues[] {
  if (plan.kind === "problem") return [{ ...base, sizeType: batchSizes[0], count: 1, packsNeeded: packs }];
  const lines: ScheduleLineValues[] = [];
  if (plan.full > 0) lines.push({ ...base, sizeType: batchSizes[0], count: plan.full, packsNeeded: packs });
  if (plan.half) lines.push({ ...base, sizeType: half, count: 1, packsNeeded: lines.length ? null : packs });
  return lines;
}
