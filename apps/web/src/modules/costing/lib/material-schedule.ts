import { z } from "zod";
import { dollars, unitDollars } from "./landed-costs";

export const materialSchedulePath = "/finance/costing/material-cost-schedule";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const money = z.number();
const lineSchema = z.object({
  landedCostId: z.string(), invoiceCode: text, supplierName: text, mode: z.number(), costedAt: z.string(), materialName: text, materialCode: text, kind: z.number(),
  batchNumber: text, quantity: z.number(), unit: text, rateUsd: money, amountUsd: money, allocationUsd: money, allocationPerUnitUsd: money, unitCostUsd: money, totalUsd: money,
});
const topUpSchema = z.object({
  landedCostId: z.string(), invoiceCode: text, supplierName: text, postedAt: z.string(), materialName: text, materialCode: text, kind: z.number(), batchNumber: text, unit: text,
  onHandQuantity: z.number(), usedQuantity: z.number(), perUnitUsd: money, onHandUsd: money, usedUsd: money, totalUsd: money,
});
export const materialScheduleSchema = z.object({
  year: z.number(), month: z.number(), amountUsd: money, allocationUsd: money, totalUsd: money, topUpUsd: money, invoicesToCost: z.number(),
  lines: z.array(lineSchema), topUps: z.array(topUpSchema),
});
export type MaterialSchedule = z.infer<typeof materialScheduleSchema>;
export type ScheduleLine = MaterialSchedule["lines"][number];
export type ScheduleTopUp = MaterialSchedule["topUps"][number];

export interface ScheduleGroup { label: string; lines: ScheduleLine[]; amountUsd: number; allocationUsd: number; totalUsd: number }
const sum = (lines: readonly ScheduleLine[], pick: (line: ScheduleLine) => number) => lines.reduce((total, line) => total + pick(line), 0);
/** Raw materials, then packaging materials, each with its own total. A kind with nothing costed is left out. */
export const scheduleGroups = (lines: readonly ScheduleLine[]): ScheduleGroup[] => ([[0, "Raw materials"], [1, "Packaging materials"]] as const)
  .map(([kind, label]) => ({ label, lines: lines.filter((line) => line.kind === kind) })).filter((group) => group.lines.length > 0)
  .map((group) => ({ ...group, amountUsd: sum(group.lines, (line) => line.amountUsd), allocationUsd: sum(group.lines, (line) => line.allocationUsd), totalUsd: sum(group.lines, (line) => line.totalUsd) }));

/** The month in the address, or the current one when it is missing or not a month. */
export const scheduleMonth = (value: string | null, today = new Date()) => {
  const match = /^(20\d{2})-(0[1-9]|1[0-2])$/.exec(value ?? "");
  return match ? { year: Number(match[1]), month: Number(match[2]) } : { year: today.getFullYear(), month: today.getMonth() + 1 };
};
/** Amounts in the tables go without the sign, which is in the heading, so a long amount stays on one line. */
const plain = (value: string) => value.replace(/^\$\s/, "");
export const usd = (amount: number) => plain(dollars(amount));
export const unitUsd = (amount: number) => plain(unitDollars(amount));
export const noBatch = "Not in stock records yet";
