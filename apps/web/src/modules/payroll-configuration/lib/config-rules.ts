import type { ConfigCommand, PayGrade, TaxSchedule, PensionRate, OvertimeRate } from "../schemas/contracts";
export function newGradeProblem(body: Extract<ConfigCommand, { kind: "grade" }>, rows: readonly PayGrade[]): string | null {
  return rows.some((row) => row.id !== body.id && row.name.trim().toLocaleLowerCase() === body.body.name.trim().toLocaleLowerCase())
    ? "A pay grade with this name already exists. Review that grade instead."
    : null;
}
export function newBandProblem(body: Extract<ConfigCommand, { kind: "band" }>, rows: readonly TaxSchedule[]): string | null {
  return rows.some((row) => row.id === body.body.effectiveFrom.slice(0, 10)) ? "Tax bands already start on this date. Delete them first to replace them." : null;
}
export function newPensionProblem(body: Extract<ConfigCommand, { kind: "pension" }>, rows: readonly PensionRate[]): string | null {
  return rows.some((row) => Date.parse(row.effectiveFrom) === Date.parse(body.body.effectiveFrom))
    ? "A SSNIT rate with this effective start already exists; the server cannot choose between equal start dates reliably."
    : null;
}
export function newOvertimeProblem(body: Extract<ConfigCommand, { kind: "overtime" }>, rows: readonly OvertimeRate[]): string | null {
  return rows.some((row) => Date.parse(row.effectiveFrom) === Date.parse(body.body.effectiveFrom))
    ? "An overtime rate already starts on this date. Delete it first to replace it."
    : null;
}
