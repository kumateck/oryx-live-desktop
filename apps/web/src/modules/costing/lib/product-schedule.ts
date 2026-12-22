import { z } from "zod";

export const productSchedulePath = "/finance/costing/product-costing-schedule";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const lineSchema = z.object({
  materialName: text, materialCode: text, kind: z.number(), batchNumber: text, usedQuantity: z.number(), returnedQuantity: z.number(), quantity: z.number(), unit: text,
  unitCostUsd: z.number().nullish().transform((value) => value ?? null), totalUsd: z.number().nullish().transform((value) => value ?? null), notCosted: text, needsCost: z.boolean(),
});
const productSchema = z.object({
  productId: text, productName: text, productCode: text, batchNumbers: z.array(z.string()), rawUsd: z.number(), packagingUsd: z.number(), totalUsd: z.number(), lines: z.array(lineSchema),
});
const topUpSchema = z.object({
  landedCostId: z.string(), invoiceCode: text, materialName: text, materialCode: text, kind: z.number(), batchNumber: text, usedQuantity: z.number(), unit: text, perUnitUsd: z.number(), usedUsd: z.number(),
});
export const productScheduleSchema = z.object({
  year: z.number(), month: z.number(), rawUsd: z.number(), packagingUsd: z.number(), totalUsd: z.number(), topUpUsd: z.number(), linesToCost: z.number(),
  products: z.array(productSchema), topUps: z.array(topUpSchema),
});
export type ProductSchedule = z.infer<typeof productScheduleSchema>;
export type ScheduleProduct = ProductSchedule["products"][number];
export type ProductLine = ScheduleProduct["lines"][number];
export type ProductTopUp = ProductSchedule["topUps"][number];

/** Old records did not keep the production batch, so their product is not known. */
export const productName = (product: ScheduleProduct) => product.productName ?? "Product not recorded";
export const batchesOf = (product: ScheduleProduct) => product.batchNumbers.length ? `Batches ${product.batchNumbers.join(", ")}` : null;
export const linesToCost = (product: ScheduleProduct) => product.lines.filter((line) => line.needsCost).length;
/** Raw materials, then packaging materials. A kind with nothing used is left out. */
export const productGroups = (product: ScheduleProduct) => ([[0, "Raw materials", product.rawUsd], [1, "Packaging materials", product.packagingUsd]] as const)
  .map(([kind, label, totalUsd]) => ({ label, totalUsd, lines: product.lines.filter((line) => line.kind === kind) })).filter((group) => group.lines.length > 0);
/** Said on the page and on paper, because the totals leave these materials out. */
export const missingCosts = (count: number) => `${count} material line${count === 1 ? " has" : "s have"} no cost yet and ${count === 1 ? "is" : "are"} not in the totals.`;
