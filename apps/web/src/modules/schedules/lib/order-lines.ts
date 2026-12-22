import type { DepartmentOrder } from "@/modules/department-orders/public";
import type { ScheduleLineValues } from "../schemas/schedule-schema";
import { plannedLines, type BatchPlan } from "./batch-plan";
import { packsPlanned } from "./schedule-line-merge";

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

const makeOf = (demand: PlannableDemand): Pick<ScheduleLineValues, "product" | "packing" | "market"> => ({
  product: { value: demand.productId, label: demand.productName }, packing: { value: demand.packingId, label: demand.packingName }, market: demand.customer });

/**
 * Demands for the same product, packing style and customer as one, whichever orders they come from, so the batches are
 * worked out once for all their packs. Packs already on the schedule's lines for the same product, style and customer
 * are added, because the new batches take the place of those lines.
 */
export function combineDemands(demands: readonly PlannableDemand[], current: readonly ScheduleLineValues[]): PlannableDemand[] {
  const combined = new Map<string, PlannableDemand>();
  for (const demand of demands) {
    const key = `${demand.productId}:${demand.packingId}:${demand.customer?.value ?? ""}`;
    const earlier = combined.get(key);
    if (!earlier) { combined.set(key, { ...demand, packs: demand.packs + packsPlanned(current, makeOf(demand)) }); continue; }
    earlier.packs += demand.packs;
    if (!earlier.customerOrderCode.split(", ").includes(demand.customerOrderCode)) earlier.customerOrderCode += `, ${demand.customerOrderCode}`;
  }
  return [...combined.values()];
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
    return plannedLines(makeOf(demand), plan, demand.packs);
  });
  return { lines: planned, problems };
}
