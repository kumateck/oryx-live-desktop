import type { ModuleManifest } from "../contract";

export const manifest = {
  id: "customer-quotations",
  label: "Customer quotations",
  root: "/crm/quotations",
  order: 91,
  access: { kind: "all", permissions: ["ViewCustomerQuotations"] },
  routes: [
    // Amending an ordered quotation is its own task.
    { pattern: "/crm/quotations/:id/amend", access: { kind: "all", permissions: ["ViewCustomerQuotations", "CanAmendCustomerQuotation"] } },
  ],
} satisfies ModuleManifest<"customer-quotations", "/crm/quotations">;
