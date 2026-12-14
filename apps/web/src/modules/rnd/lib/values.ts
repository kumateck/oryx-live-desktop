import { z } from "zod";
import { formatQuantityNumber } from "@/shared/units/quantity";

/** A number the person may leave empty. An empty number box holds NaN. */
export const maybeNumber = z.number().or(z.nan());
export const asNumber = (value: number | null | undefined): number => value ?? Number.NaN;
export const orNull = (value: number): number | null => Number.isNaN(value) ? null : value;
export const needed = (message: string, longest = 2000) => z.string().trim().min(1, message).max(longest, `Keep this under ${longest} characters`);
export const optional = (longest = 2000) => z.string().max(longest, `Keep this under ${longest} characters`);
export const positive = (message: string) => z.number(message).gt(0, message);
export const textOrNull = (value: string): string | null => value.trim() || null;

/** A name a formula can use, such as `gross` or `tare_1`. */
export const keyPattern = /^[A-Za-z][A-Za-z0-9_]{0,49}$/;
/** The next unused name in a series: P1, P2, P3. */
export function nextKey(prefix: string, used: readonly (string | null | undefined)[]): string {
  const taken = new Set(used);
  let number = used.length + 1;
  while (taken.has(`${prefix}${number}`)) number += 1;
  return `${prefix}${number}`;
}

/** Names the new lines of a list, each with its own name. Lines that have one keep it, because others point to it. */
export function withKeys<T extends { key?: string | null }>(prefix: string, rows: readonly T[]): T[] {
  const used = rows.flatMap((row) => row.key ? [row.key] : []);
  return rows.map((row) => { if (row.key) return row; const key = nextKey(prefix, used); used.push(key); return { ...row, key }; });
}

/** A number exactly as it was entered, with its unit. */
export const amount = (value: number | null | undefined, unit?: string | null): string | null => value === null || value === undefined ? null : [formatQuantityNumber(value, "entered"), unit].filter(Boolean).join(" ");
/** The words for a limit: "at least 95 %", "2 to 8 °C". */
export function limitText(lower: number | null | undefined, upper: number | null | undefined, unit?: string | null): string | null {
  const low = amount(lower), high = amount(upper);
  if (low === null && high === null) return null;
  return [low !== null && high !== null ? `${low} to ${high}` : low !== null ? `at least ${low}` : `at most ${high ?? ""}`, unit].filter(Boolean).join(" ");
}
