import type { DepartmentOrder } from "@/modules/department-orders/public";
import { plannedLines, type BatchPlan } from "./batch-plan";

/** One customer's open part of a product on a department production order: what a schedule line is planned from. */
export interface PlannableDemand {
  orderCode: string; customerOrderCode: string; customer: { value: string; label: string } | null;
  productId: string; productName: string; packingId: string; packingName: string; packs: number; ordered: number;
}

/**
 * The customer demands still to make on a department production order. Only approved, unrejected customer orders are
 * planned, each for what is still outstanding, so a part-packed order is completed by a later production.
 */
export function plannableDemands(order: DepartmentOrder): PlannableDemand[] {
  return order.lines.flatMap((line) => {
    const { id, packingId } = line.product;
    if (!id || !packingId) return [];
    return line.customers.flatMap((demand) => {
      const packs = Math.ceil(demand.remaining);
      return demand.orderId && demand.approved && !demand.rejected && packs > 0 ? [{
        orderCode: order.code, customerOrderCode: demand.orderCode, customer: demand.customer.id ? { value: demand.customer.id, label: demand.customer.name } : null,
        productId: id, productName: [line.product.code, line.product.name].filter(Boolean).join(" - "), packingId, packingName: line.product.packing ?? "Unnamed style", packs, ordered: demand.ordered,
      }] : [];
    });
  });
}

/**
 * The schedule lines for the chosen demands: per demand, its full batches and any half batch, with the customer as
 * market. A demand the server could not plan keeps one full batch, and its problem is reported to check.
 */
export function orderScheduleLines(demands: readonly PlannableDemand[], plans: readonly BatchPlan[]) {
  const problems: string[] = [];
  const planned = demands.flatMap((demand, index) => {
    const plan = plans[index] ?? { kind: "problem" as const, message: "The server did not answer for this product." };
    if (plan.kind === "problem") problems.push(`${demand.customerOrderCode}, ${demand.productName}: ${plan.message}`);
    return plannedLines({ product: { value: demand.productId, label: demand.productName }, packing: { value: demand.packingId, label: demand.packingName }, market: demand.customer }, plan, demand.packs);
  });
  return { lines: planned, problems };
}
