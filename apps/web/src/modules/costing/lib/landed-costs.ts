import { z } from "zod";
import { formatMoney } from "@/shared/procurement/price";

export const landedCostKeys = {
  view: "CanViewLandedCosts", post: "CanPostLandedCost", topUp: "CanPostLandedCostTopUp", cancel: "CanCancelLandedCost",
  viewBatches: "CanViewMaterialBatchCosts", viewSchedule: "CanViewMaterialCostSchedule", viewProductSchedule: "CanViewProductCostingSchedule", setRate: "CanSetFreeZonesRate",
} as const;
export const landedCostsPath = "/finance/costing/landed-costs";
export const batchCostsPath = "/finance/costing/batch-costs";
export const landedCostPath = (id: string) => `${landedCostsPath}/${encodeURIComponent(id)}`;
export const seaMode = 0;
export const airMode = 1;
/** Bought in the country: costed at the invoice price alone. */
export const localMode = 2;
export const modeLabel = (mode: number, containers = 0) => mode === localMode ? "Local" : mode === airMode ? "Air" : containers > 0 ? `Sea · ${containers} container${containers === 1 ? "" : "s"}` : "Sea";
/** Costs are kept in US dollars. */
export const dollars = (amount: number | null | undefined) => formatMoney(amount, "$");
/** The price of one unit. A piece of packaging can cost a few cents, so prices under a dollar keep up to four decimals. */
export const unitDollars = (amount: number | null | undefined) => typeof amount === "number" && Math.abs(amount) >= 0.01 && Math.abs(amount) < 1
  ? `$ ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}` : dollars(amount);

const text = z.string().nullish().transform((value) => value?.trim() || null);
const money = z.number();
export const pendingCostSchema = z.object({
  shipmentInvoiceId: z.string(), invoiceCode: text, supplierName: text, local: z.boolean(), clearedAt: z.string(), materials: z.number(),
  suggestedFreight: money, suggestedInsurance: money, currency: text,
});
export const costSummarySchema = z.object({
  id: z.string(), invoiceCode: text, supplierName: text, mode: z.number(), clearedAt: z.string(), costedAt: z.string(),
  fobUsd: money, otherChargesUsd: money, pendingCharges: z.number(),
});
export const costLineSchema = z.object({
  id: z.string(), materialName: text, materialCode: text, quantity: z.number(), unit: text,
  rateUsd: money, amountUsd: money, allocationUsd: money, allocationPerUnitUsd: money, unitCostUsd: money,
});
const chargeSchema = z.object({ description: text, amount: money, currency: text, rate: money, amountUsd: money, topUp: z.boolean() });
const topUpBatchSchema = z.object({ materialName: text, batchNumber: text, unit: text, onHandQuantity: z.number(), usedQuantity: z.number(),
  perUnitUsd: money, onHandUsd: money, usedUsd: money });
const topUpSchema = z.object({ id: z.string(), postedAt: z.string(), month: z.string(), amountUsd: money, onHandUsd: money, usedUsd: money, batches: z.array(topUpBatchSchema) });
export const costDetailSchema = costSummarySchema.extend({
  containers: z.number(), dollarRate: money, invoiceCurrency: text, invoiceRate: money, freight: money, insurance: money,
  freightInsuranceUsd: money, billingUsd: money, freeZonesUsd: money, version: z.number(), costedBy: text, cancelledAt: text, cancelReason: text,
  lines: z.array(costLineSchema), charges: z.array(chargeSchema), topUps: z.array(topUpSchema),
});
export const batchCostSchema = z.object({
  materialBatchId: z.string(), batchNumber: text, materialName: text, materialCode: text, dateReceived: z.string(), landedCostId: text, invoiceCode: text, unit: text,
  invoicePriceUsd: money.nullish().transform((value) => value ?? null), unitCostUsd: money.nullish().transform((value) => value ?? null), notCosted: text,
});
export const freeZonesRateSchema = z.object({ id: z.string(), amountPerContainer: money, currency: text, effectiveDate: z.string() });
export type PendingCost = z.infer<typeof pendingCostSchema>;
export type CostSummary = z.infer<typeof costSummarySchema>;
export type CostDetail = z.infer<typeof costDetailSchema>;
export type CostLine = z.infer<typeof costLineSchema>;
export type CostTopUp = CostDetail["topUps"][number];
export type BatchCost = z.infer<typeof batchCostSchema>;

const amount = (message: string) => z.number({ message }).min(0, "This cannot be negative");
export const landedCostFormSchema = z.object({
  mode: z.string().refine((value) => [seaMode, airMode, localMode].map(String).includes(value), "Choose sea or air"),
  containers: z.number().nullable(), freight: amount("Enter the freight, or 0"), insurance: amount("Enter the insurance, or 0"),
}).refine((value) => value.mode !== String(seaMode) || (Number.isInteger(value.containers) && Number(value.containers) > 0),
  { path: ["containers"], message: "Enter the number of containers" });
export type LandedCostFormValues = z.infer<typeof landedCostFormSchema>;

const option = z.object({ value: z.string().min(1), label: z.string() });
export const freeZonesRateFormSchema = z.object({
  amount: z.number({ message: "Enter the fee for one container" }).refine((value) => value > 0, "The fee must be above zero"),
  currency: option.nullable().refine((value): boolean => Boolean(value), "Choose the currency"),
  from: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the date the fee starts"),
});
export type FreeZonesRateFormValues = z.infer<typeof freeZonesRateFormSchema>;
