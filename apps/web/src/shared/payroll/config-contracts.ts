import { z } from "zod";
const money = z.number().finite().nonnegative();
const percent = money.max(100);
const date = z.iso.datetime({ offset: true, local: true });
const dated = { effectiveFrom: date, effectiveTo: date.nullish().transform((value) => value ?? null) };
export const payGradeSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  minSalary: money,
  maxSalary: money,
  level: z
    .union([z.literal(0), z.literal(1), z.literal(2)])
    .nullish()
    .transform((value) => value ?? null),
});
/** A complete set of yearly PAYE bands. Its start date is its identity. The last band has no upper limit. */
export const taxScheduleSchema = z
  .object({
    effectiveFrom: date,
    current: z.boolean(),
    problem: z.string().nullish().transform((value) => value ?? null),
    bands: z.array(z.object({ upTo: money.nullish().transform((value) => value ?? null), rate: percent })).min(1),
  })
  .transform((row) => ({ ...row, id: row.effectiveFrom.slice(0, 10) }));
export const payrollRulesSchema = z.object({
  partMonth: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  partMonthDays: z.number().int().default(22),
  bonusTaxRate: percent,
  bonusLimitPercent: percent,
  overtimeTaxRate: percent,
  overtimeLimitPercent: percent,
  overtimeExcessTaxRate: percent,
  overtimeIncomeLimit: money,
  nonResidentTaxRate: percent,
  nonResidentBonusTaxRate: percent,
  casualTaxRate: percent,
});
export const pensionSchema = z.object({
  id: z.uuid(),
  employeeRate: percent,
  employerRate: percent,
  tier2Rate: percent,
  insurableEarningsCeiling: money,
  ...dated,
});
const times = money.max(10);
export const overtimeRateSchema = z.object({
  id: z.uuid(),
  effectiveFrom: date,
  monthlyHours: money,
  workingDayRate: times,
  restDayRate: times,
  holidayRate: times,
  juniorStaff: z.boolean(),
  seniorStaff: z.boolean(),
  seniorManagement: z.boolean(),
});
const uniqueIds = (rows: { id: string }[]) => new Set(rows.map((row) => row.id)).size === rows.length;
export const gradesSchema = z.array(payGradeSchema).refine(uniqueIds, "Repeated pay grade identity");
export const taxSchedulesSchema = z.array(taxScheduleSchema).refine(uniqueIds, "Two sets of tax bands start on one date");
export const pensionsSchema = z.array(pensionSchema).refine(uniqueIds, "Repeated SSNIT rate identity");
export const overtimeRatesSchema = z.array(overtimeRateSchema).refine(uniqueIds, "Repeated overtime rate identity");
export type PayGrade = z.infer<typeof payGradeSchema>;
export type TaxSchedule = z.infer<typeof taxScheduleSchema>;
export type PayrollRules = z.infer<typeof payrollRulesSchema>;
export type PensionRate = z.infer<typeof pensionSchema>;
export type OvertimeRate = z.infer<typeof overtimeRateSchema>;
export type GradeBody = Omit<PayGrade, "id">;
export type BandBody = Pick<TaxSchedule, "effectiveFrom" | "bands">;
export type PensionBody = Omit<PensionRate, "id">;
export type OvertimeBody = Omit<OvertimeRate, "id">;
export type ConfigRecord = { kind: "grade"; row: PayGrade } | { kind: "band"; row: TaxSchedule } | { kind: "pension"; row: PensionRate } | { kind: "overtime"; row: OvertimeRate };
export type ConfigCommand = { kind: "grade"; body: GradeBody; id?: string } | { kind: "band"; body: BandBody } | { kind: "pension"; body: PensionBody } | { kind: "overtime"; body: OvertimeBody };
export type ConfigKind = ConfigRecord["kind"];
