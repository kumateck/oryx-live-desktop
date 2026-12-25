import { z } from "zod";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { chosen, dateText, dayInBooks, ledgerRoot, roleLabel, type LedgerCompany } from "./ledger";
import { addressDay } from "./statements";

// The numbers are the server's.
export const costMethods = [{ value: "0", label: "The average cost of the item, over all its batches" }, { value: "1", label: "The cost of each batch itself" }] as const;
export const costMethodLabel = (method: number) => method === 1 ? "Cost of each batch" : "Average cost of the item";
/** Where goods can be, in the order they pass: the uses of the stock accounts, then where cost ends. */
export const stockPlaces = [{ place: 6, name: "quarantine", label: "In quarantine" }, { place: 7, name: "materials", label: "Materials" }, { place: 8, name: "production", label: "In production" }, { place: 9, name: "finished", label: "Finished goods" }] as const;
const left: Readonly<Record<number, string>> = { 4: "Claimed from the supplier", 14: "Sold", 15: "Rejected or lost" };
export const placeLabel = (place: number) => stockPlaces.find((item) => item.place === place)?.label ?? left[place] ?? roleLabel(place);
const parts = ["The goods themselves", "Freight, duty and other purchase costs", "Material", "Labour", "Overhead", "Costs that came late"] as const;
// By the server's number, because other parts of the ledger bring numbers of their own.
const laterParts: Readonly<Record<number, string>> = { 130: "Rebate from the supplier" };
export const partLabel = (part: number) => parts[part] ?? laterParts[part] ?? "Other";
/** The system worked these out, so they show at most four decimals. */
export const amountOf = (quantity: number, unit: string) => `${formatQuantityNumber(quantity, "calculated")} ${unit}`;

export interface StockChoice { asOf: string; place: number | null }
export function readStockChoice(params: URLSearchParams, company: LedgerCompany, today = new Date()): StockChoice {
  return { asOf: addressDay(params.get("asOf")) ?? dateText(dayInBooks(company, today)), place: stockPlaces.find((item) => item.name === params.get("place"))?.place ?? null };
}
export function stockParams(choice: StockChoice, company: string) {
  const place = stockPlaces.find((item) => item.place === choice.place)?.name;
  return new URLSearchParams({ company, asOf: choice.asOf, ...(place ? { place } : {}) });
}
export const batchPath = (id: string, company: string) => `${ledgerRoot}/stock-value/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const placeRow = { batches: z.number(), value: z.number(), actualCost: z.number(), withoutBatch: z.number(), ledger: z.number() };
export const stockValueSchema = z.object({ method: z.number(), agrees: z.boolean(), places: z.object({ place: z.number(), ...placeRow }).array(), total: z.object(placeRow) });
export type StockValue = z.infer<typeof stockValueSchema>;
/** What the stock of a place is worth: its batches, and what stands there without one. */
export const bookValue = (row: Pick<StockValue["total"], "value" | "withoutBatch">) => Number((row.value + row.withoutBatch).toFixed(6));
export const differs = (row: StockValue["total"]) => bookValue(row) !== Number(row.ledger.toFixed(6));
export const stockBatchSchema = z.object({ id: z.string(), number: z.string(), item: z.string(), unit: z.string(), place: z.number(), quantity: z.number(), value: z.number(), actualCost: z.number() });
export type StockBatch = z.infer<typeof stockBatchSchema>;
const link = z.object({ id: z.string(), number: z.string(), item: z.string(), quantity: z.number(), unit: z.string(), cost: z.number() });
export type BatchLink = z.infer<typeof link>;
export const batchCostSchema = z.object({ id: z.string(), number: z.string(), item: z.string(), unit: z.string(), produced: z.boolean(), inProgress: z.boolean(), quantity: z.number(), cost: z.number(),
  parts: z.object({ part: z.number(), cost: z.number() }).array(), places: z.object({ place: z.number(), quantity: z.number(), cost: z.number() }).array(), madeFrom: link.array(), usedIn: link.array() });
export type BatchCost = z.infer<typeof batchCostSchema>;
/** The cost of one unit; null while there is no output to share it over. */
export const unitCost = (batch: Pick<BatchCost, "quantity" | "cost">) => batch.quantity > 0 ? batch.cost / batch.quantity : null;

export const productionKinds = [{ value: "0", label: "Labour" }, { value: "1", label: "Overhead" }] as const;
export const productionKindLabel = (kind: number) => kind === 0 ? "Labour" : "Overhead";
export const productionRateSchema = z.object({ id: z.string(), ownMayApprove: z.boolean().default(false), kind: z.number(), workCentre: z.string(), monthlyCost: z.number(), normalHours: z.number(), hourlyRate: z.number(), fromDate: z.string(), status: z.number(), createdById: z.string(), createdBy: text, decidedBy: text, decisionReason: text });
export type ProductionRate = z.infer<typeof productionRateSchema>;
export const productionRateFormSchema = z.object({ kind: chosen("Choose labour or overhead"), workCentre: z.string().trim().min(1, "Name the work centre").max(100, "Keep this within 100 characters"),
  monthlyCost: z.number({ message: "Enter the cost of a month" }).positive("Enter an amount above zero"), normalHours: z.number({ message: "Enter the hours" }).positive("Enter hours above zero").max(1_000_000, "Check the hours"),
  fromDate: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the day the rate starts") });
export type ProductionRateFormValues = z.infer<typeof productionRateFormSchema>;
