import type { ModuleManifest } from "../contract";

/**
 * The finished goods warehouse's department production orders: any department's, chosen on the page, with each
 * customer's packing lists made from them. The pages are the department order module's warehouse view.
 */
export const manifest = {
  id: "warehouse-production-orders",
  label: "Production orders (FG warehouse)",
  root: "/warehouse/production-orders",
  order: 95,
  access: { kind: "all", permissions: ["CanViewOrder"] },
} satisfies ModuleManifest<"warehouse-production-orders", "/warehouse/production-orders">;
