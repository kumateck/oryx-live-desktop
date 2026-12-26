import { z } from "zod";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => value ?? null);
/** The numbers are the server's. */
export const kpiUnit = { percent: 0, days: 1, times: 2, money: 3, count: 4, hours: 5, rate: 6 } as const;
export const kpiBetter = { higher: 0, lower: 1, neither: 2 } as const;

const kpi = z.object({
  code: z.string(), name: z.string(), unit: z.number().int().min(0).max(6), better: z.number().int().min(0).max(2), value: amount, previous: amount,
  topLabel: text, top: amount, bottomLabel: text, bottom: amount, formula: text, standard: text, missing: text, note: text,
});
export type Kpi = z.output<typeof kpi>;
const group = z.object({ name: z.string(), missing: text, kpis: z.array(kpi) });
export type KpiGroup = z.output<typeof group>;
export const kpiReportSchema = z.object({
  from: z.string(), to: z.string(), compareFrom: z.string(), compareTo: z.string(), generatedAt: z.string(), scope: text, currency: text,
  warnings: z.array(z.string()), groups: z.array(group), gaps: z.array(z.object({ name: z.string(), standard: text, needs: text })),
});
export type KpiReportData = z.output<typeof kpiReportSchema>;

const choices = z.array(z.object({ id: z.string(), name: z.string().nullish().transform((value) => value?.trim() || "Unnamed") }));
export const kpiChoicesSchema = z.object({ companies: choices, sites: choices });
export type KpiChoices = z.output<typeof kpiChoicesSchema>;
