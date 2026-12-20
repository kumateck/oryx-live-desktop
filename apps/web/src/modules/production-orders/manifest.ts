import type { ModuleManifest } from "../contract";

/**
 * CRM → Customer Orders: Customer Quotations & Orders and Create Quotation. A customer order made by submitting a
 * quotation keeps its own page under the same root, read with CanViewOrder by packing lists, invoices and waybills.
 */
export const manifest = {
  id: "production-orders",
  label: "Customer orders",
  root: "/crm/production-order",
  order: 92,
  access: { kind: "all", permissions: ["CanViewOrder"] },
  routes: [
    { pattern: "/crm/production-order", access: { kind: "all", permissions: ["ViewCustomerQuotations"] } },
    { pattern: "/crm/production-order/new", access: { kind: "all", permissions: ["CreateCustomerQuotation"] } },
  ],
} satisfies ModuleManifest<"production-orders", "/crm/production-order">;
