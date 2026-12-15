import type { ScheduleLineValues } from "../schemas/schedule-schema";
import { batchSizes } from "./schedule-products";

const full = batchSizes[0].value;
/** Full batches of one product, packing style and market belong on one line; half batches may repeat. */
const sameFullLine = (a: ScheduleLineValues, b: ScheduleLineValues) => a.sizeType.value === full && b.sizeType.value === full
  && Boolean(a.product) && a.product?.value === b.product?.value && a.packing?.value === b.packing?.value && (a.market?.value ?? null) === (b.market?.value ?? null);

const packs = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;

/**
 * Adds planned lines to a schedule's lines. A full-batch line for a product, packing style and market already on the
 * list adds its batches (and packs needed) to that line instead of repeating it. A first line nobody has filled in is
 * replaced.
 */
export function mergeScheduleLines(current: readonly ScheduleLineValues[], planned: readonly ScheduleLineValues[]): ScheduleLineValues[] {
  const [first] = current;
  const next = current.length === 1 && first && !first.product ? [] : current.map((line) => ({ ...line }));
  for (const line of planned) {
    const existing = next.find((item) => sameFullLine(item, line));
    if (existing) {
      existing.count += line.count;
      const total = packs(existing.packsNeeded) + packs(line.packsNeeded);
      existing.packsNeeded = total > 0 ? total : existing.packsNeeded;
    } else next.push({ ...line });
  }
  return next;
}

/** The earlier line a full-batch line repeats, or null: the planner adds the batches there instead. */
export function repeatedLine(lines: readonly ScheduleLineValues[], index: number): number | null {
  const line = lines[index];
  if (!line) return null;
  const earlier = lines.slice(0, index).findIndex((item) => sameFullLine(item, line));
  return earlier < 0 ? null : earlier;
}
