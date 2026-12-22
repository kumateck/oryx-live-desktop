import type { ScheduleLineValues } from "../schemas/schedule-schema";
import { batchSizes } from "./schedule-products";

const full = batchSizes[0].value;
/** Full batches of one product, packing style and market belong on one line; half batches may repeat. */
const sameFullLine = (a: ScheduleLineValues, b: ScheduleLineValues) => a.sizeType.value === full && b.sizeType.value === full && sameMake(a, b);

/** One product, packing style and market: orders that share these are made together. */
export const sameMake = (a: Pick<ScheduleLineValues, "product" | "packing" | "market">, b: Pick<ScheduleLineValues, "product" | "packing" | "market">) =>
  Boolean(a.product) && a.product?.value === b.product?.value && a.packing?.value === b.packing?.value && (a.market?.value ?? null) === (b.market?.value ?? null);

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

/** The packs the lines for one product, packing style and market are already planned for. */
export const packsPlanned = (lines: readonly ScheduleLineValues[], make: Pick<ScheduleLineValues, "product" | "packing" | "market">) =>
  lines.reduce((total, line) => sameMake(line, make) ? total + packs(line.packsNeeded) : total, 0);

/**
 * Adds lines planned from production orders. Their batches already cover the packs of the matching lines on the list,
 * so they take the place of those lines. Matching lines that name no packs were counted by hand and are kept.
 */
export function mergeOrderLines(current: readonly ScheduleLineValues[], planned: readonly ScheduleLineValues[]): ScheduleLineValues[] {
  const covered = (line: ScheduleLineValues) => packsPlanned(current, line) > 0 && planned.some((item) => sameMake(item, line));
  return mergeScheduleLines(current.filter((line) => !covered(line)), planned);
}

/** The earlier line a full-batch line repeats, or null: the planner adds the batches there instead. */
export function repeatedLine(lines: readonly ScheduleLineValues[], index: number): number | null {
  const line = lines[index];
  if (!line) return null;
  const earlier = lines.slice(0, index).findIndex((item) => sameFullLine(item, line));
  return earlier < 0 ? null : earlier;
}
