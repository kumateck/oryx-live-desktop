import type { ModuleManifest } from "../contract";

/**
 * Production planning's read-only view of production orders: only the orders, and lines, for products of the user's
 * own department. The pages are the production order module's, opened in its department view.
 */
export const manifest = {
  id: "department-production-orders",
  label: "Production orders (department)",
  root: "/production/orders",
  order: 49,
  access: { kind: "all", permissions: ["CanViewOrder"], departmentType: 0 },
} satisfies ModuleManifest<"department-production-orders", "/production/orders">;
