import { z } from "zod";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => value ?? null);
/** The numbers are the server's. */
export const riskKind = { raw: 0, packaging: 1, finished: 2 } as const;
export const riskGroup = { expired: 0, three: 1, six: 2, twelve: 3, noDate: 4 } as const;
export const riskBasis = { estimated: 0, expired: 1, noUse: 2, shortRecords: 3, units: 4, noDate: 5 } as const;

const choice = z.object({ id: z.string(), name: text.transform((value) => value ?? "Unnamed"), departmentId: text });
const total = z.object({
  group: z.number().int().min(0).max(4), batches: z.number(), value: amount, notCosted: z.number(), leftValue: amount, leftNotCosted: z.number(), notEstimated: z.number(), notEstimatedValue: amount,
});
export type RiskTotal = z.output<typeof total>;
const stock = z.object({
  kind: z.number().int().min(0).max(2), group: z.number().int().min(0).max(4), itemId: z.string(), code: text, name: text, packingStyle: text, batchId: z.string(), batchNumber: text,
  departmentName: text, warehouseId: text, warehouseName: text, issuedToProduction: z.boolean(), expiryDate: text, retest: z.boolean(), daysLeft: amount,
  quantity: z.number(), unit: text, unitCost: amount, value: amount, notCosted: text,
});
export type RiskStock = z.output<typeof stock>;
const row = stock.extend({ basis: z.number().int().min(0).max(5), usedInPeriod: amount, useDays: amount, usePer30Days: amount, leftQuantity: amount, leftValue: amount });
export type RiskRow = z.output<typeof row>;
const held = stock.extend({ reason: text });
export type HeldRow = z.output<typeof held>;
const period = z.object({ departmentName: text, finishedGoods: z.boolean(), from: text, days: z.number(), shortened: z.boolean(), tooShort: z.boolean() });
export type UsePeriod = z.output<typeof period>;

export const expiryRiskSchema = z.object({
  generatedAt: z.string(), asOf: z.string(), months: z.number(), useMonths: z.number(), kind: amount, departmentId: text, departmentName: text, warehouseId: text, warehouseName: text,
  currency: text.transform((value) => value ?? "USD"), groups: z.array(total), rows: z.array(row), notReleased: z.array(held), usePeriods: z.array(period),
  laterBatches: z.number(), unlimitedMaterials: z.number(), departments: z.array(choice), warehouses: z.array(choice),
});
export type ExpiryRiskData = z.output<typeof expiryRiskSchema>;
