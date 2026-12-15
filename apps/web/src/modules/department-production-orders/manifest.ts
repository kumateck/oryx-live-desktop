import type { ModuleManifest } from "../contract";

/**
 * Production planning's department production orders: only the user's own department's, which the server enforces.
 * The pages are the department order module's, opened in its production view; nothing is changed from here.
 */
export const manifest = {
  id: "department-production-orders",
  label: "Production orders (department)",
  root: "/production/orders",
  order: 49,
  access: { kind: "all", permissions: ["CanViewOrder"], departmentType: 0 },
} satisfies ModuleManifest<"department-production-orders", "/production/orders">;
