import type { DepartmentDemand, DepartmentOrder, DepartmentOrderLine } from "../schemas/department-order-schema";
import { signerRole, type SignerLine } from "@/shared/reviews/document-signers";

export const crmDepartmentOrdersPath = "/crm/department-orders";
export const generateDepartmentOrdersPath = `${crmDepartmentOrdersPath}/new`;

/**
 * Where department orders are seen from. CRM (management) sees every department and generates them; a production
 * department sees only its own, which the server enforces; the finished goods warehouse chooses a department and
 * makes each customer's packing list from it.
 */
export type DepartmentOrderView = "crm" | "production" | "warehouse";
interface ViewSettings { eyebrow: string; list: string; chooseDepartment: boolean; audit: { module: string; subModule: string }; signers: readonly SignerLine[] }
export const departmentOrderViews: Record<DepartmentOrderView, ViewSettings> = {
  crm: { eyebrow: "CRM", list: crmDepartmentOrdersPath, chooseDepartment: true, audit: { module: "CRM", subModule: "Production Orders" }, signers: [{ label: "Prepared by", role: signerRole.prepared }, { label: "General Manager" }] },
  production: { eyebrow: "PRODUCTION PLANNING", list: "/production/orders", chooseDepartment: false, audit: { module: "Production", subModule: "Production Orders" }, signers: [{ label: "Prepared by", role: signerRole.prepared }, { label: "Production Manager" }] },
  warehouse: { eyebrow: "FG WAREHOUSE", list: "/warehouse/production-orders", chooseDepartment: true, audit: { module: "Finished Goods Warehouse", subModule: "Production Orders" }, signers: [{ label: "Prepared by", role: signerRole.prepared }, { label: "Warehouse Manager" }] },
};
export const departmentOrderPath = (view: DepartmentOrderView, id: string) => `${departmentOrderViews[view].list}/${id}`;
export const customerOrderPath = (id: string) => `/crm/production-order/${id}`;

export const departmentOrderPermissions = { view: "CanViewOrder", generate: "ConvertCustomerQuotation", packingList: "CanGeneratePackingList", planBatches: "CanCreateProductSchedule" } as const;

/** A quotation chosen elsewhere to start generating from; passed as router state. */
export function readGenerateStart(state: object | null | undefined): string | null {
  if (!state || !("quotationId" in state)) return null;
  return typeof state.quotationId === "string" && state.quotationId ? state.quotationId : null;
}

/** One customer order of a customer on a department order, and its lines for this department's products. */
export interface CustomerOrderPart { orderId: string | null; orderCode: string; quotationCode: string | null; approved: boolean; rejected: boolean; promised: string | null;
  lines: { key: string; product: DepartmentOrderLine["product"]; demand: DepartmentDemand }[] }
export interface CustomerPart { key: string; name: string; address: string | null; orders: CustomerOrderPart[]; remaining: number }

/** The department order turned around: each customer, their customer orders, and what they asked this department for. */
export function customersOf(order: DepartmentOrder): CustomerPart[] {
  const customers = new Map<string, CustomerPart>();
  for (const line of order.lines) {
    for (const demand of line.customers) {
      const key = demand.customer.id ?? demand.customer.name;
      const customer = customers.get(key) ?? { key, name: demand.customer.name, address: demand.customer.address, orders: [], remaining: 0 };
      customers.set(key, customer);
      let part = customer.orders.find((item) => item.orderId === demand.orderId && item.orderCode === demand.orderCode);
      if (!part) { part = { orderId: demand.orderId, orderCode: demand.orderCode, quotationCode: demand.quotationCode, approved: demand.approved, rejected: demand.rejected, promised: demand.promised, lines: [] }; customer.orders.push(part); }
      part.lines.push({ key: line.key, product: line.product, demand });
      if (!demand.rejected) customer.remaining += demand.remaining;
    }
  }
  return [...customers.values()].sort((a, b) => a.name.localeCompare(b.name))
    .map((customer) => ({ ...customer, orders: [...customer.orders].sort((a, b) => a.orderCode.localeCompare(b.orderCode)) }));
}

/** The product and packing style pairs one customer order has on this department order. */
export const linesOf = (part: CustomerOrderPart): Set<string> => new Set(part.lines.map((line) => `${line.product.id ?? ""}|${line.product.packingId ?? ""}`));

/** "3 batches", "2 batches and a half batch", from the server's batch plan. */
export function batchText(plan: { full: number; half: boolean } | null): string {
  if (!plan) return "–";
  const full = plan.full === 1 ? "1 batch" : `${plan.full} batches`;
  if (!plan.half) return full;
  return plan.full === 0 ? "A half batch" : `${full} and a half batch`;
}
