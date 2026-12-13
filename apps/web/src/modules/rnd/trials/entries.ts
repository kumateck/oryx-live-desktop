import type { ProcedureStage, Stage, StageEntry } from "../lib/api";
import { EntryKind } from "../lib/labels";
import { amount, limitText } from "../lib/values";

/** One thing a person can write into a stage's record, as the procedure asks for it. */
export interface EntryTarget {
  kind: 0 | 1 | 2 | 3 | 6; key: string | null; name: string; unit: string | null; limit: string | null; isText: boolean; needsCalibration: boolean; earlier: StageEntry | null }

const inForce = (stage: Stage, kind: number, key: string | null) => (stage.entries ?? []).find((entry) => entry.kind === kind && !entry.isCorrected && (entry.key ?? null) === key) ?? null;
const target = (stage: Stage, kind: EntryTarget["kind"], key: string | null, name: string, part: Partial<EntryTarget> = {}): EntryTarget => ({ kind, key, name, unit: null, limit: null, isText: false, needsCalibration: false, ...part, earlier: kind === EntryKind.note ? null : inForce(stage, kind, key) });

export function entryTargets(stage: Stage): EntryTarget[] {
  const asked: ProcedureStage = stage.definition ?? {};
  return [
    ...(asked.needsLineClearance ? [target(stage, EntryKind.clearance, null, "Line clearance", { isText: true })] : []),
    ...(asked.equipment ?? []).map((item) => target(stage, EntryKind.equipment, item.key ?? null, item.name ?? "Equipment", { isText: true, needsCalibration: Boolean(item.needsCalibration) })),
    ...(asked.parameters ?? []).map((item) => target(stage, EntryKind.parameter, item.key ?? null, item.name ?? "Parameter", { unit: item.unit ?? null, limit: limitText(item.lower, item.upper, item.unit), isText: Boolean(item.isText) })),
    ...(asked.yield ? [target(stage, EntryKind.yield, null, "Yield", { unit: asked.yield.unit ?? null, limit: `${limitText(asked.yield.lowerPercent, asked.yield.upperPercent, "%") ?? ""} of ${amount(asked.yield.theoretical, asked.yield.unit) ?? ""}` })] : []),
  ];
}
export const noteTarget = (stage: Stage) => target(stage, EntryKind.note, null, "Note", { isText: true });
/** Equipment is recorded by its number; everything else by its value or words. */
export const entryText = (entry: StageEntry): string | null => entry.value === null || entry.value === undefined ? entry.text ?? null : amount(entry.value, entry.unit);
export const inOrder = (stage: Stage): StageEntry[] => [...(stage.entries ?? [])].sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
