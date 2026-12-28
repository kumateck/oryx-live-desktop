/**
 * Documents decided on the page that shows them, because that page checks more than a signature: a roster's conflicts, the stock
 * behind a transfer. The server's DirectApprovalTypes holds the same list. They are listed in My pending approvals and opened there.
 */
interface DirectDocument { label: string; place: string; staged: boolean; page: (id: string, parentId: string | null) => string }

const direct = {
  ShiftSchedule: { label: "Shift roster", place: "the shift schedule", staged: true, page: (id) => `/plan-shift/${id}/calendar` },
  ShiftSwapRequest: { label: "Shift swap", place: "Shift swaps", staged: true, page: () => "/shift-swaps" },
  StepException: { label: "Batch step exception", place: "Production, under step exceptions", staged: true, page: () => "/production/step-exceptions" },
  RawMaterialDisposal: { label: "Raw material disposal", place: "Warehouse, under material disposals", staged: true, page: () => "/warehouse/expired-materials/disposals?kind=raw" },
  PackagingMaterialDisposal: { label: "Packaging material disposal", place: "Warehouse, under material disposals", staged: true, page: () => "/warehouse/expired-materials/disposals?kind=packaging" },
  IssuedBmrRevision: { label: "Issued BMR change", place: "Quality assurance, under issued BMRs", staged: true, page: () => "/qa/issued-bmrs" },
  StockTransferSource: { label: "Stock transfer", place: "Production, under stock transfer requests", staged: true, page: (id) => `/production/stock-transfer-requests/${id}/details` },
  SwapRequest: { label: "Warehouse batch swap", place: "Warehouse, under swap requests", staged: true, page: (id) => `/warehouse/swap-requests/${id}/details` },
  StockEntry: { label: "Store receipt", place: "Stores, under the receiving area", staged: true, page: () => "/extrals/receiving-area" },
  StockMigration: { label: "Opening balances and stock top-ups", place: "Settings, under the upload center", staged: true, page: (id) => `/settings/upload-center/stock-migrations/${id}` },
  ServiceProformaInvoice: { label: "Service provider's proforma invoice", place: "Stores, under service proforma invoices", staged: true, page: () => "/extrals/service-proforma-request" },
  CommercialTransaction: { label: "Customer order (PFI, invoice and packing lists)", place: "Finance, under customer purchase orders", staged: true, page: (id) => `/finance/costing/customer-orders/${id}` },
  CreditNote: { label: "Credit note", place: "Costing, under credit notes", staged: true, page: (id) => `/finance/costing/credit-notes/${id}` },
  EhsIncidentClosure: { label: "Incident closure", place: "EHS, under incidents", staged: true, page: (id) => `/ehs/incidents/${id}` },
  EhsObservationClosure: { label: "Observation closure", place: "EHS, under observations", staged: true, page: (id) => `/ehs/observations/${id}` },
  EhsInspectionClosure: { label: "Inspection closure", place: "EHS, under inspections", staged: true, page: (id) => `/ehs/inspections/${id}` },
  EhsAuditClosure: { label: "EHS audit closure", place: "EHS, under audits", staged: true, page: (id) => `/ehs/audits/${id}` },
  StaffCase: { label: "Staff case", place: "Human resources, under staff cases", staged: false, page: (id) => `/hr/staff-cases/${id}` },
  JobExecution: { label: "Finished job", place: "Stores, under job requests", staged: false, page: (id, parentId) => `/extrals/job-requests/${parentId ?? id}/details` },
  JobOrderExecution: { label: "Finished job order", place: "Stores, under job orders", staged: false, page: (id, parentId) => `/extrals/job-orders/${parentId ?? id}/details` },
} as const satisfies Record<string, DirectDocument>;

const documents: ReadonlyMap<string, DirectDocument> = new Map(Object.entries(direct));
export const directDocument = (type: string): DirectDocument | null => documents.get(type) ?? null;
/** Those that can have approval stages in Settings. One named person decides the others. */
export const stagedDirectDocuments = [...documents].filter(([, item]) => item.staged).map(([value, item]) => ({ value, label: item.label }));
