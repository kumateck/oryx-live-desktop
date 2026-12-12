import type { PatternDay } from "./crew-api";

/** The longest cycle the server accepts. */
export const longestCycle = 56;
export interface PatternRun { shift: { value: string; label: string } | null; days: number }
/** The select value of a day off, which has no shift type. */
export const dayOff = "off";

/** Neighbouring days of the same shift, as people describe a pattern: five mornings, two off. */
export function patternRuns(days: readonly PatternDay[]): PatternRun[] {
  const runs: PatternRun[] = [];
  for (const day of days) {
    const value = day.shiftTypeId ?? dayOff;
    const last = runs.at(-1);
    if (last?.shift?.value === value) last.days += 1;
    else runs.push({ shift: { value, label: day.shiftTypeId ? day.shiftName ?? "Unnamed shift" : "Day off" }, days: 1 });
  }
  return runs;
}
export const runDays = (runs: readonly PatternRun[]): (string | null)[] =>
  runs.flatMap((run) => Array.from({ length: run.days }, () => run.shift && run.shift.value !== dayOff ? run.shift.value : null));
export const patternText = (days: readonly PatternDay[]): string =>
  patternRuns(days).map((run) => run.shift?.value === dayOff ? `${run.days} off` : `${run.days} × ${run.shift?.label ?? "Unnamed shift"}`).join(", ");
/** Starting days that share the cycle out between the crews, so that each is on a different part of it. */
export const spreadStarts = (crews: number, cycle: number): number[] => Array.from({ length: crews }, (_, index) => 1 + Math.floor((index * cycle) / crews));
/** The Monday of the week a schedule starts in: the usual first day of a pattern. */
export function mondayOf(value: string): Date {
  const day = new Date(`${value.slice(0, 10)}T00:00:00`);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
}
