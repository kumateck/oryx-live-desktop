import { documentLabel } from "@/modules/pending-approvals/lib/approval-documents";
import { stagedDirectDocuments } from "@/modules/pending-approvals/lib/direct-documents";
import { isTestResult, requiredApprovalLabels } from "@/shared/approvals/required-approvals";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
const standard = ["PackingDeviation", "CostingPriceList", "CustomerQuotation", "SupplierPricingAgreement", "Payment", "StaffRequisition", "PayrollRun", "PerformanceReview", "JobRequest", "ProductionOrder", "TrialRequisition", "PurchaseRequisition", "StockRequisition", "PurchaseOrder", "BillingSheet", "LeaveRequest", "OvertimeRequest", "AllocateProductionOrder", "ShipmentDocument", "ProformaInvoice", "FinishedGoodsTransferNote", "StockAdjustment", "StockDiscrepancy", "ShipmentDiscrepancy", "RndProject", "RndFormulation", "QcStandardTestProcedure", "QcWorksheetTemplate", "QcSpecification", "QcWorksheetInstance", "QcOosCase", "QcMaterialRetest"];
// Test results go through the workflow for what was tested; one without a configured stage uses Test results (Response).
const testResultRoutes: readonly SelectOption[] = [
  { value: "ResponseMaterial", label: "Test results · Material (raw or packaging)" },
  { value: "ResponseProductFinished", label: "Test results · Product, finished" },
  { value: "ResponseProductIntermediateGeneral", label: "Test results · Intermediate or bulk, non-Beta (tablet, syrup, ointment)" },
  { value: "ResponseProductIntermediateBeta", label: "Test results · Intermediate or bulk, Beta" },
];
// Saved under an Oryx Next key the backend does not read.
const legacyOptions: readonly SelectOption[] = [
  { value: "ProductionExtraPackingQaGmAccess", label: "Extra material · QA GM all-department access" },
];
const humanize = (value: string) => value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^Rnd /, "R&D ").replace(/^Qc /, "QC ");
const stockRoutes: readonly SelectOption[] = [
  { value: "RawStockRequisition", label: "Stock requisition · raw materials" },
  { value: "PackageStockRequisition", label: "Stock requisition · packaging materials" },
];
const stockAdjustmentRoutes: readonly SelectOption[] = [
  { value: "RawStockAdjustment", label: "Stock adjustment · raw materials" },
  { value: "PackageStockAdjustment", label: "Stock adjustment · packaging materials" },
];
export const allowsAlternativeRoles = (document: string | undefined) =>
  stockAdjustmentRoutes.some((route) => route.value === document);

export const approvalDocuments: readonly SelectOption[] = [
  ...standard.map((value) => ({ value, label: humanize(value) })),
  ...stockRoutes,
  ...stockAdjustmentRoutes,
  { value: "ProductionExtraPacking", label: "Production extra material" },
  ...["ApprovedVendorList", "StpRevision"].map((value) => ({ value, label: documentLabel(value) })),
  ...stagedDirectDocuments,
  // The stock issue check is its document review now (Settings → Document reviews), not an approval workflow.
  { value: "Response", label: "Test results (Response)" },
  ...testResultRoutes,
];
/** What removing a document's workflow means for new ones. */
export const withoutWorkflow = (type: string) => type === "PackingDeviation"
  ? "Packing deviations still require a decision by an authorized QA reviewer."
  : type === "EhsIncidentClosure" || type === "EhsObservationClosure" || type === "EhsInspectionClosure" || type === "EhsAuditClosure" ? "Without one, anybody who may see and close the record decides, except the person who asked. The system never closes one."
  : isTestResult(type) ? "Test results need an approver: these will use the shared Test results workflow, and cannot be submitted without one."
  : Object.hasOwn(requiredApprovalLabels, type) || /^Qc[A-Z]/.test(type) ? "New ones cannot be submitted or approved until another workflow is set up."
  : "With no other workflow for them, the system approves new ones automatically.";
export const isLegacyApprovalDocument = (value: string) => legacyOptions.some((option) => option.value === value);
export const approvalDocumentLabel = (value: string) => {
  const legacy = legacyOptions.find((option) => option.value === value);
  const override = stockRoutes.find((option) => value.startsWith(`${option.value}:`));
  if (override) return `${override.label} · department override`;
  return legacy ? `${legacy.label} (legacy)` : approvalDocuments.find((option) => option.value === value)?.label ?? humanize(value);
};
/** Every word typed must appear in the document's shown name or in one of its approvers. */
export function matchesApproval(row: { itemType: string; approvalStages: readonly { role?: { name?: string | null | undefined } | null | undefined; user?: { name?: string | null | undefined } | null | undefined }[] }, search: string): boolean {
  const text = [approvalDocumentLabel(row.itemType), ...row.approvalStages.map((stage) => stage.role?.name ?? stage.user?.name ?? "")].join(" ").toLocaleLowerCase();
  return search.toLocaleLowerCase().split(/\s+/).every((word) => text.includes(word));
}
export function documentOptions(current?: string, departments: readonly SelectOption[] = []): readonly SelectOption[] {
  const options = [...approvalDocuments, ...departments.flatMap((department) => stockRoutes.map((route) => ({
    value: `${route.value}:${department.value}`, label: `${route.label} · ${department.label}`,
  })))];
  return current && !options.some((option) => option.value === current) ? [...options, { value: current, label: approvalDocumentLabel(current) }] : options;
}
