import { z } from "zod";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const share = z.number().nullish().transform((value) => value ?? null);
const figures = {
  sales: z.number(), cost: z.number(), profit: z.number(), margin: share, previousSales: z.number(), previousCost: z.number(), previousProfit: z.number(), previousMargin: share, lost: z.number(),
  change: z.object({ volume: z.number(), price: z.number(), cost: z.number(), newlySold: z.number(), noLongerSold: z.number() }),
  madeOf: z.object({ materials: z.number(), labour: z.number(), overhead: z.number(), lateCosts: z.number(), notKnown: z.number() }),
};
const total = z.object({ ...figures, products: z.number(), atALoss: z.number() });
const customer = z.object({ name: z.string(), quantity: z.number(), sales: z.number(), cost: z.number(), profit: z.number(), margin: share });
const product = z.object({
  ...figures, key: z.string(), name: z.string(), unit: text, quantity: z.number(), previousQuantity: z.number(), shareOfSales: share, unitPrice: share, unitCost: share, unitProfit: share,
  customers: z.array(customer), costOutsideDeliveries: z.number(),
});
export type ProfitProduct = z.output<typeof product>;
export type ProfitFigures = Pick<ProfitProduct, keyof typeof figures>;
export const profitabilitySchema = z.object({
  from: z.string(), to: z.string(), compareFrom: z.string(), compareTo: z.string(), generatedAt: z.string(), company: z.string(), currency: text, warnings: z.array(z.string()), total,
  products: z.array(product), checks: z.array(z.object({ role: z.number(), batches: z.number(), withoutBatch: z.number(), ledger: z.number() })),
});
export type Profitability = z.output<typeof profitabilitySchema>;
export const profitCompaniesSchema = z.array(z.object({ id: z.string(), name: z.string().nullish().transform((value) => value?.trim() || "Unnamed") }));
