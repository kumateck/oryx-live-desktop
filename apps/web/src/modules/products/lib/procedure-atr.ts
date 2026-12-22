import type { DomainEntitiesRoutesProcedureAtrMatchDto as SavedMatch } from "@/shared/api/generated/products";
import type { ProcedureStep } from "./procedure";
import { ardLabel, atrAction } from "./procedure-actions";

/** What the receiving product has for an ATR, by the server's status number. */
export const atrMatchStatus = { ready: 0, missing: 1, duplicate: 2, sourceUnavailable: 3 } as const;

/** One ATR of a procedure being copied: a step and the analytical raw data it uses there, whoever carries it out. */
export interface AtrItem { key: string; operation: string; ardId: string | null; people: string[] }

export type AtrState =
  | { kind: "ready"; ard: { value: string; label: string } }
  | { kind: "missing" | "duplicate"; test: string }
  | { kind: "unavailable" };

const itemKey = (step: ProcedureStep, ardId: string | undefined) => `${step.key}:${ardId ?? "none"}`;

export function atrItems(steps: readonly ProcedureStep[]): AtrItem[] {
  return steps.flatMap((step) => {
    const items = new Map<string, AtrItem>();
    for (const party of step.parties) {
      if (party.action.value !== atrAction) continue;
      const key = itemKey(step, party.ard?.value);
      const item = items.get(key) ?? { key, operation: step.operation.label, ardId: party.ard?.value ?? null, people: [] };
      items.set(key, { ...item, people: [...item.people, party.who.label] });
    }
    return [...items.values()];
  });
}

const stages = ["Intermediate", "Bulk", "Finished"] as const;
const analysisTypes = ["chemical", "microbial"] as const;

/** What the receiving product has for one item. Anything the server did not answer for counts as unavailable, so it blocks the copy. */
export function atrState(item: AtrItem, matches: readonly SavedMatch[]): AtrState {
  const match = item.ardId ? matches.find((candidate) => candidate.sourceArdId === item.ardId) : undefined;
  if (match?.status === atrMatchStatus.ready && match.ardId) return { kind: "ready", ard: { value: match.ardId, label: ardLabel(match.stpNumber, match.stage) } };
  if (match?.status !== atrMatchStatus.missing && match?.status !== atrMatchStatus.duplicate) return { kind: "unavailable" };
  const test = [typeof match.stage === "number" ? stages[match.stage] : undefined, typeof match.analysisType === "number" ? analysisTypes[match.analysisType] : undefined].filter(Boolean).join(" ");
  return { kind: match.status === atrMatchStatus.missing ? "missing" : "duplicate", test };
}

/** Says plainly what is missing for which product. */
export function atrProblem(state: Exclude<AtrState, { kind: "ready" }>, product: string): string {
  if (state.kind === "missing") return `${product} has no ${state.test} ATR.`;
  if (state.kind === "duplicate") return `${product} has more than one ${state.test} ATR, so QC must keep one.`;
  return "The original procedure has no usable ATR here. Correct it in that procedure, or remove it from this copy.";
}

/** True when removing this ATR leaves a critical step with nobody to complete it, so the step is left out as well. */
export function removalDropsStep(steps: readonly ProcedureStep[], removed: ReadonlySet<string>, key: string): boolean {
  const step = steps.find((candidate) => candidate.parties.some((party) => party.action.value === atrAction && itemKey(candidate, party.ard?.value) === key));
  return Boolean(step?.isCritical && step.parties.every((party) => party.action.value === atrAction && (itemKey(step, party.ard?.value) === key || removed.has(itemKey(step, party.ard?.value)))));
}

/**
 * The steps to save on the receiving product: each ATR linked to that product's own document, with the same people at the
 * same step. Null while an ATR is neither linked nor removed, or when nothing would be left to save.
 */
export function stepsForProduct(steps: readonly ProcedureStep[], matches: readonly SavedMatch[], removed: ReadonlySet<string>): ProcedureStep[] | null {
  const states = new Map(atrItems(steps).map((item) => [item.key, atrState(item, matches)]));
  if ([...states].some(([key, state]) => state.kind !== "ready" && !removed.has(key))) return null;
  const result = steps.flatMap((step) => {
    const parties = step.parties.flatMap((party) => {
      if (party.action.value !== atrAction) return [party];
      const key = itemKey(step, party.ard?.value);
      const state = states.get(key);
      return state?.kind === "ready" && !removed.has(key) ? [{ ...party, ard: state.ard }] : [];
    });
    return step.isCritical && step.parties.length > 0 && parties.length === 0 ? [] : [{ ...step, parties }];
  });
  return result.length > 0 ? result : null;
}
