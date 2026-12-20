/** CRM quotations, as the Final Finished Goods Processes document lays them out. */
export const audit = { module: "CRM", subModule: "Customer Orders" } as const;

export const customerOrdersPath = "/crm/production-order";
export const createQuotationPath = "/crm/production-order/new";
export const customerQuotationCreatePath = (customerId: string) => `/crm/customers/${customerId}/quotations/create`;
export const quotationPath = (id: string) => `/crm/quotations/${id}`;
export const editQuotationPath = (id: string) => `/crm/quotations/${id}/edit`;

/** One backend key per task. */
export const quotationPermissions = {
  view: "ViewCustomerQuotations",
  create: "CreateCustomerQuotation",
  submit: "ConvertCustomerQuotation",
  editSubmitted: "CanAmendCustomerQuotation",
  remove: "CanDeleteCustomerQuotation",
  hold: "CanHoldCustomerQuotation",
} as const;

export const quotationStatuses = { draft: 0, submitted: 1, hold: 2, partial: 3, full: 4 } as const;
export type QuotationStatus = (typeof quotationStatuses)[keyof typeof quotationStatuses];
export const quotationStatusLabels: Record<QuotationStatus, string> = {
  0: "Draft", 1: "Submitted (PO generated)", 2: "Hold", 3: "Partial Fulfillment", 4: "Fully Fulfillment",
};
export const isQuotationStatus = (value: number): value is QuotationStatus => value in quotationStatusLabels;

/** The key editing needs: a draft is the quotation maker's; a submitted quotation changes the orders and has its own key. */
export const editPermission = (status: QuotationStatus) => status === quotationStatuses.draft ? quotationPermissions.create : quotationPermissions.editSubmitted;

/** What the quotation allows. A held quotation allows nothing but release; a fully fulfilled one cannot change. */
export function quotationActions(status: QuotationStatus) {
  const held = status === quotationStatuses.hold;
  return {
    edit: !held && status !== quotationStatuses.full,
    copy: !held,
    remove: status === quotationStatuses.draft,
    hold: !held && status !== quotationStatuses.full,
    release: held,
  };
}

/** Total packs of a line: shippers × packs per shipper + loose packs. */
export const linePacks = (shippers: number, loose: number, perShipper: number) =>
  (Number.isFinite(shippers) ? shippers : 0) * Math.max(0, perShipper) + (Number.isFinite(loose) ? loose : 0);
