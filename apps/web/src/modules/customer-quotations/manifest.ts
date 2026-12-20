import type { ModuleManifest } from "../contract";

/** CRM quotations: one quotation, its edit page. The list and Create Quotation are in CRM → Customer Orders. */
export const manifest = {
  id: "customer-quotations",
  label: "Customer quotations",
  root: "/crm/quotations",
  order: 91,
  access: { kind: "all", permissions: ["ViewCustomerQuotations"] },
  routes: [
    // One page edits a draft (CreateCustomerQuotation) or a submitted quotation (CanAmendCustomerQuotation), by the
    // record's state; the page and the server check the key the record needs.
    { pattern: "/crm/quotations/:id/edit", access: { kind: "some", permissions: ["CreateCustomerQuotation", "CanAmendCustomerQuotation"] } },
  ],
} satisfies ModuleManifest<"customer-quotations", "/crm/quotations">;
