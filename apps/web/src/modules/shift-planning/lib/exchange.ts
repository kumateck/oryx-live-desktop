import { employeeName, type Assignment, type ShiftEmployee } from "../schemas/contracts";
import { day } from "./calendar";

export interface ExchangeChoice { employee: ShiftEmployee; shifts: Assignment[] }

/** The other people on the schedule with the shifts of theirs that can be taken in exchange: still to come, and not the same shift. */
export function exchangeChoices(rows: readonly Assignment[], from: Assignment, employeeId: string, today = day(new Date())): ExchangeChoice[] {
  const people = new Map<string, ExchangeChoice>();
  const ordered = [...rows].sort((a, b) => a.scheduleDate.localeCompare(b.scheduleDate));
  for (const row of ordered) {
    const date = row.scheduleDate.slice(0, 10);
    if (date < today || (date === from.scheduleDate.slice(0, 10) && row.shiftType.shiftTypeId === from.shiftType.shiftTypeId)) continue;
    for (const employee of row.employees) {
      if (employee.employeeId === employeeId) continue;
      const found = people.get(employee.employeeId);
      if (found) found.shifts.push(row);
      else people.set(employee.employeeId, { employee, shifts: [row] });
    }
  }
  return [...people.values()].sort((a, b) => employeeName(a.employee).localeCompare(employeeName(b.employee)));
}
