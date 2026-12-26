import { expect, it } from "vitest";
import { overtimeCommand, overtimeEditorSchema, bandEditorSchema, gradeEditorSchema, pensionEditorSchema, bandCommand, bandDefaults, gradeCommand } from "./schemas/editor-schema";
import { gradesSchema, taxSchedulesSchema } from "./schemas/contracts";
import { rulesDefaults, rulesPayload, rulesSchema } from "./schemas/rules-schema";
import { newOvertimeProblem, newBandProblem, newPensionProblem } from "./lib/config-rules";
const id = "258da105-a506-44a9-8ff5-8d005a54f294";
it("preserves zero rates and junior level while requiring an ordered salary range", () => {
  const values = { name: "Junior", minSalary: 0, maxSalary: 100, level: { value: "0" as const, label: "Junior" } };
  expect(gradeEditorSchema.safeParse(values).success).toBe(true);
  expect(gradeCommand(values, null)).toMatchObject({ body: { level: 0, minSalary: 0 } });
  expect(gradeEditorSchema.safeParse({ ...values, minSalary: 101 }).success).toBe(false);
});
const bands = [{ upTo: 7056, rate: 0 }, { upTo: 8016, rate: 5 }, { upTo: null, rate: 10 }];
it("saves a whole set of bands, with each band above the one before and no limit on the last", () => {
  const values = { from: new Date(2026, 8, 1), bands };
  expect(bandEditorSchema.safeParse(values).success).toBe(true);
  expect(bandCommand(values)).toEqual({ kind: "band", body: { effectiveFrom: "2026-09-01T00:00:00Z", bands } });
  expect(bandEditorSchema.safeParse({ ...values, from: null }).success).toBe(false);
  expect(bandEditorSchema.safeParse({ ...values, bands: [{ upTo: Number.NaN, rate: 0 }, { upTo: null, rate: 5 }] }).success).toBe(false);
  expect(bandEditorSchema.safeParse({ ...values, bands: [{ upTo: 100, rate: 0 }, { upTo: 90, rate: 5 }, { upTo: null, rate: 6 }] }).success).toBe(false);
  // Removing the old last band leaves a limit behind on the new one.
  expect(bandCommand({ ...values, bands: [{ upTo: 100, rate: 3 }] })).toMatchObject({ body: { bands: [{ upTo: null, rate: 3 }] } });
});
it("starts a new set from the bands in force and keeps zero SSNIT rates", () => {
  const [current] = taxSchedulesSchema.parse([{ effectiveFrom: "2026-09-01T00:00:00Z", current: true, bands }]);
  expect(bandDefaults(current)).toEqual({ from: null, bands });
  expect(bandDefaults(undefined).bands).toHaveLength(1);
  expect(pensionEditorSchema.safeParse({ employeeRate: 0, employerRate: 0, tier2Rate: 0, ceiling: 0, from: new Date(2026, 0, 1), to: null }).success).toBe(true);
});
it("keeps every payroll rule, including zero, and refuses more than 100 percent", () => {
  const rules = {
    partMonth: 2 as const, partMonthDays: 22, bonusTaxRate: 0, bonusLimitPercent: 15, overtimeTaxRate: 5, overtimeLimitPercent: 50, overtimeExcessTaxRate: 10, overtimeIncomeLimit: 18000,
    nonResidentTaxRate: 25, nonResidentBonusTaxRate: 20, casualTaxRate: 5,
  };
  expect(rulesPayload(rulesDefaults(rules))).toEqual(rules);
  expect(rulesPayload(rulesDefaults({ ...rules, partMonth: 3, partMonthDays: 26 }))).toMatchObject({ partMonth: 3, partMonthDays: 26 });
  expect(rulesSchema.safeParse({ ...rulesDefaults(rules), partMonthDays: 0 }).success).toBe(false);
  expect(rulesSchema.safeParse(rulesDefaults(rules)).success).toBe(true);
  expect(rulesSchema.safeParse({ ...rulesDefaults(rules), casualTaxRate: 101 }).success).toBe(false);
  expect(rulesSchema.safeParse({ ...rulesDefaults(rules), partMonth: null }).success).toBe(false);
});
it("accepts server-local ISO timestamps but rejects duplicate row identities", () => {
  const row = { id, name: "Junior", minSalary: 0, maxSalary: 100, level: 0 };
  expect(gradesSchema.safeParse([row, row]).success).toBe(false);
  expect(taxSchedulesSchema.parse([{ effectiveFrom: "2026-01-01T00:00:00", current: true, bands }])[0]?.id).toBe("2026-01-01");
});
it("refuses a second set of bands on one date", () => {
  const existing = taxSchedulesSchema.parse([{ effectiveFrom: "2026-09-01T00:00:00Z", current: true, bands }]);
  const command = { kind: "band" as const, body: { effectiveFrom: "2026-09-01T00:00:00Z", bands } };
  expect(newBandProblem(command, existing)).toContain("already start");
  expect(newBandProblem({ ...command, body: { ...command.body, effectiveFrom: "2027-01-01T00:00:00Z" } }, existing)).toBeNull();
});
it("rejects ambiguous SSNIT rates with equal effective starts", () => {
  const body = { employeeRate: 1, employerRate: 2, tier2Rate: 1, insurableEarningsCeiling: 100, effectiveFrom: "2026-01-01T00:00:00Z", effectiveTo: null };
  expect(newPensionProblem({ kind: "pension", body }, [{ id, ...body }])).not.toBeNull();
});
it("keeps an unpaid overtime rate of zero, needs a grade and refuses a percentage or a second rate on one date", () => {
  const values = { from: new Date(2026, 0, 1), monthlyHours: 173.33, workingDayRate: 0, restDayRate: 1.5, holidayRate: 2, juniorStaff: true, seniorStaff: false, seniorManagement: false };
  expect(overtimeEditorSchema.safeParse(values).success).toBe(true);
  expect(overtimeEditorSchema.safeParse({ ...values, juniorStaff: false }).success).toBe(false);
  expect(overtimeEditorSchema.safeParse({ ...values, restDayRate: 150 }).success).toBe(false);
  const command = overtimeCommand(values);
  expect(command).toMatchObject({ kind: "overtime", body: { workingDayRate: 0, monthlyHours: 173.33, effectiveFrom: "2026-01-01T00:00:00Z" } });
  if (command?.kind !== "overtime") throw new Error("Expected an overtime command");
  expect(newOvertimeProblem(command, [{ id, ...command.body }])).toContain("already starts");
  expect(newOvertimeProblem(command, [{ id, ...command.body, effectiveFrom: "2026-02-01T00:00:00Z" }])).toBeNull();
});
