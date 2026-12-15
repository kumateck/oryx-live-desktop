import { z } from "zod";
import { plannedLines, type BatchPlan } from "./batch-plan";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const named = z.object({ id: z.string().nullish(), name: text, code: text }).nullish();

/** An approved production order still waiting for its goods, as far as planning a schedule needs it. */
const orderSchema = z.object({
  id: z.string().nullish(), code: text, approved: z.boolean().nullish(), approvalRejectedAt: z.string().nullish(), status: z.number().nullish(),
  promisedDeliveryDate: z.string().nullish(), customer: z.object({ id: z.string().nullish(), name: text }).nullish(),
  products: z.array(z.object({ product: named, productPacking: named, totalOrderQuantity: z.number().nullish(), remainingQuantity: z.number().nullish(), fulfilled: z.boolean().nullish() })).nullish(),
});
export const plannableOrdersSchema = z.array(orderSchema).nullish().transform((rows) => (rows ?? []).flatMap((order) => {
  // Approved orders not fully packed are planned (status 2 is the server's Fully packed). A part-packed order is
  // planned for what is still outstanding, so a later production completes it.
  if (!order.id || !order.approved || order.approvalRejectedAt || order.status === 2) return [];
  const lines = (order.products ?? []).flatMap((line) => {
    const outstanding = Math.ceil(line.remainingQuantity ?? line.totalOrderQuantity ?? 0);
    return line.product?.id && line.productPacking?.id && !line.fulfilled && outstanding > 0 ? [{
      productId: line.product.id, productName: [line.product.code, line.product.name].filter(Boolean).join(" - ") || "Unnamed product",
      packingId: line.productPacking.id, packingName: line.productPacking.name ?? "Unnamed style", packs: outstanding, ordered: line.totalOrderQuantity ?? outstanding,
    }] : [];
  });
  return lines.length ? [{ id: order.id, code: order.code ?? "Unnumbered order", promised: order.promisedDeliveryDate ?? null,
    customer: order.customer?.id ? { value: order.customer.id, label: order.customer.name ?? "Unnamed customer" } : null, lines }] : [];
}));
export type PlannableOrder = z.infer<typeof plannableOrdersSchema>[number];

/**
 * The schedule lines for the chosen orders: per order line, its full batches and any half batch, with the customer
 * as market. A line the server could not plan keeps one full batch, and its problem is reported to check.
 */
export function orderScheduleLines(orders: readonly PlannableOrder[], plans: readonly BatchPlan[]) {
  const lines = orders.flatMap((order) => order.lines.map((line) => ({ order, line })));
  const problems: string[] = [];
  const planned = lines.flatMap(({ order, line }, index) => {
    const plan = plans[index] ?? { kind: "problem" as const, message: "The server did not answer for this product." };
    if (plan.kind === "problem") problems.push(`${order.code}, ${line.productName}: ${plan.message}`);
    return plannedLines({ product: { value: line.productId, label: line.productName }, packing: { value: line.packingId, label: line.packingName }, market: order.customer }, plan, line.packs);
  });
  return { lines: planned, problems };
}
