import type { ModuleManifest } from "../contract";

/**
 * CRM → Production Orders: every department's open customer demand by product, with suggested batches. Customer
 * Production Orders are made by submitting quotations. Production planning (/production/orders) shows the user's own
 * department's; the finished goods warehouse (/warehouse/production-orders) keeps its department order list.
 */
export const manifest = {
  id: "department-orders",
  label: "Production orders",
  root: "/crm/department-orders",
  order: 92,
  access: { kind: "all", permissions: ["CanViewOrder"] },
} satisfies ModuleManifest<"department-orders", "/crm/department-orders">;
