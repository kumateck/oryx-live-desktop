import { assignmentKey, type Assignment, type AssignBody, type ReturnShift, type SwapBody } from "./contracts";
import type { RosterResult } from "./roster-result";
/** Checks the calendar against what the server said it saved. */
export function assignmentReconciliation(rows: Assignment[], groups: Pick<AssignBody, "shiftTypeId" | "shiftCategoryId" | "employeeIds">[], result: RosterResult): string | null {
  for (const item of result.assigned) {
    const group = groups.find((g) => g.employeeIds.includes(item.employeeId));
    const days = rows.filter(
      (r) =>
        r.shiftType.shiftTypeId === group?.shiftTypeId &&
        r.shiftCategory.id === group.shiftCategoryId &&
        r.employees.some((e) => e.employeeId === item.employeeId),
    ).length;
    if (!group || !item.days || days < item.days)
      return "The server accepted the change, but the calendar does not show every day it reported. Inspect the calendar; do not repeat the batch.";
  }
  return result.assigned.length ? null : "The server accepted the change but rostered nobody. Inspect the calendar.";
}
export function swapReconciliation(before: Assignment[], after: Assignment[], body: SwapBody): string | null {
  const key = (shift: ReturnShift, employeeId: string) => `${shift.scheduleDate.slice(0, 10)}:${shift.shiftCategoryId}:${shift.shiftTypeId}:${employeeId}`;
  const people = (rows: Assignment[]) => rows.flatMap((r) => r.employees.map((e) => `${assignmentKey(r)}:${e.employeeId}`));
  const left = [key(body, body.employeeId), ...(body.return ? [key(body.return, body.newEmployeeId)] : [])];
  const joined = [key(body, body.newEmployeeId), ...(body.return ? [key(body.return, body.employeeId)] : [])];
  const now = new Set(people(after));
  if (left.some((item) => now.has(item)) || joined.some((item) => !now.has(item)))
    return `The ${body.return ? "exchange" : "replacement"} was not confirmed in the calendar. Inspect the current assignment before retrying.`;
  const changed = new Set([...left, ...joined]);
  const unchanged = (rows: Assignment[]) => people(rows).filter((item) => !changed.has(item)).sort();
  if (JSON.stringify(unchanged(before)) !== JSON.stringify(unchanged(after)))
    return "Other assignments changed at the same time. Review the complete calendar.";
  return null;
}
