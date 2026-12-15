import type { ModuleManifest } from "../contract";

/**
 * Department production orders in CRM: every department's, and generating them from approved quotations. Production
 * planning (/production/orders) and the finished goods warehouse (/warehouse/production-orders) open the same pages
 * in their own views through their own manifests.
 */
export const manifest = {
  id: "department-orders",
  label: "Production orders",
  root: "/crm/department-orders",
  order: 92,
  access: { kind: "all", permissions: ["CanViewOrder"] },
  routes: [
    // Generating converts quotations into orders.
    { pattern: "/crm/department-orders/new", access: { kind: "all", permissions: ["CanViewOrder", "ConvertCustomerQuotation"] } },
  ],
} satisfies ModuleManifest<"department-orders", "/crm/department-orders">;
