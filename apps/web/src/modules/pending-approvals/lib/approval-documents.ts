import { packingDeviationAccess } from "@/shared/packing/yield-deviation";
import { directDocument } from "./direct-documents";
import { stockRejectionPermissions } from "./stock-rejection-access";
export const approvalsPath = "/qa/pending-approvals";
export const approvalListPath = (type: string) => `${approvalsPath}?type=${encodeURIComponent(type)}`;
export const approvalPath = (type: string, id: string) => `${approvalsPath}/${encodeURIComponent(type)}/${encodeURIComponent(id)}`;
/** Seeing the queue, approving and rejecting are three permissions. */
export const approvalPermissions = { view: "CanViewPendingApprovals", approve: "CanApprovePendingApproval", reject: "CanRejectPendingApproval" } as const;
/** An STP revision's decision key follows its stored kind (0 raw, 1 packaging, 2 product), read from the evidence. */
const stpVariant = { 0: "RawMaterial", 1: "PackagingMaterial", 2: "Product" } as const;
export const decisionPermission = (type: string, decision: Decision, stockKind: 0 | 1 | null = null, stpKind: 0 | 1 | 2 | null = null): string | null =>
  type === "PackingDeviation" ? packingDeviationAccess[decision]
    : type === "StpRevision" ? stpKind === null ? null : `Can${decision === "approve" ? "Approve" : "Reject"}${stpVariant[stpKind]}StpRevision`
    : type === "CostingPriceList" ? decision === "approve" ? "CanApproveCostingPriceList" : "CanRejectCostingPriceList"
    : decision === "reject" && stockKind !== null && ["StockRequisition", "RawStockRequisition", "PackageStockRequisition"].includes(type) ? stockRejectionPermissions[stockKind]
    : type === "StockDiscrepancy" ? decision === "approve" ? "CanApproveStockDiscrepancy" : "CanRejectStockDiscrepancy"
    : type === "ShipmentDiscrepancy" ? decision === "approve" ? "CanApproveShipmentDiscrepancy" : "CanRejectShipmentDiscrepancy"
    : type === "ApprovedVendorList" ? decision === "approve" ? "CanApproveApprovedVendorList" : "CanRejectApprovedVendorList"
    : type === "Response"
    ? decision === "approve" ? "CanApproveResponse" : "CanRejectResponse"
    : approvalPermissions[decision];
export const audit = { module: "Quality Assurance", subModule: "Pending Approvals" } as const;

/** Documents whose content this app can show, so they can be read before they are decided. The names are the server's. */
const readable = ["PackingDeviation", "PurchaseOrder", "BillingSheet", "ShipmentDocument", "PurchaseRequisition", "TrialRequisition", "StockRequisition", "StockRequisitionIssue", "RawStockRequisition", "PackageStockRequisition", "ProductionExtraPacking",
  "FinishedGoodsTransferNote", "LeaveRequest", "OvertimeRequest", "StaffRequisition", "JobRequest", "ProductionOrder", "ProformaInvoice", "AllocateProductionOrder", "StockAdjustment", "CustomerQuotation", "SupplierPricingAgreement", "PayrollRun", "PerformanceReview",
  "RndProject", "RndFormulation", "Response", "StockDiscrepancy", "ShipmentDiscrepancy", "ApprovedVendorList", "CostingPriceList", "StpRevision"] as const;
export type ReadableDocument = (typeof readable)[number];
export const isReadable = (type: string): type is ReadableDocument => (readable as readonly string[]).includes(type);

/** Documents that are signed on a page of their own, with their own checks, rather than from this queue. */
const elsewhere: Record<string, string> = { PerformanceReview: "Human resources, under performance reviews, where the complete assessment is checked", PayrollRun: "Human resources, under payroll runs, where the complete employee and payslip totals are reconciled", Payment: "Finance, under payment approvals", FormulaRevision: "the formula's own review page", ProcedureRevision: "the procedure's own review page" };
/** Where a document is decided when it is not decided here, or null when it is decided here. */
export function decidedElsewhere(type: string): string | null {
  if (type in elsewhere) return elsewhere[type] ?? null;
  const own = directDocument(type);
  if (own) return own.place;
  // Quality control documents need the approver to sign in again, which the general approval request cannot do.
  if (/^Qc[A-Z]/.test(type)) return "Quality Control, where signing asks for your password again";
  if (/^Template[A-Za-z]+Revision$/.test(type)) return "the template's own review page";
  return null;
}

const names: Record<string, string> = { PackingDeviation: "Packing yield deviation", ProductionExtraPacking: "Production extra material", RawStockRequisition: "Raw material stock requisition", PackageStockRequisition: "Packaging material stock requisition", StockRequisitionIssue: "Stock requisition issue check",
  AllocateProductionOrder: "Production order allocation", Response: "Certificate of analysis", RndProject: "R&D project", RndFormulation: "R&D formulation", ApprovedVendorList: "Approved vendor list", StpRevision: "STP revision" };
/** A document type as people say it: "PurchaseOrder" is "Purchase order", "QcCoa" is "QC COA". */
export function documentLabel(type: string | null | undefined): string {
  if (!type) return "Document";
  const known = names[type] ?? directDocument(type)?.label;
  if (known) return known;
  const words = type.replace(/^Qc(?=[A-Z])/, "QC ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/\b(Coa|Oos|Stp)\b/g, (word) => word.toUpperCase()).split(" ");
  return words.map((word, index) => index === 0 || word === word.toUpperCase() ? word : word.toLowerCase()).join(" ");
}

/** The document types with something waiting, most first; the open one is kept even at nothing so its page still makes sense. */
export function waitingDocuments(counts: Record<string, number> | undefined, open?: string | null): { type: string; count: number }[] {
  const rows = Object.entries(counts ?? {}).filter(([, count]) => count > 0).map(([type, count]) => ({ type, count }));
  if (open && !rows.some((row) => row.type === open)) rows.push({ type: open, count: 0 });
  return rows.sort((a, b) => b.count - a.count || documentLabel(a.type).localeCompare(documentLabel(b.type)));
}

/** Every word typed must appear somewhere in the values shown for the document. */
export function matchesApprovalSearch(search: string, ...values: readonly (string | null | undefined)[]): boolean {
  const text = values.filter(Boolean).join(" ").toLocaleLowerCase();
  return search.toLocaleLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** The system approves what Settings has no workflow for, and its log row names nobody. */
export const systemApproved = (comments: string | null) => comments?.startsWith("SystemAutoApproved") ?? false;

/** The server's log status: 0 pending, 1 approved, 2 rejected. */
export const logStatusLabels: Record<number, string> = { 0: "Pending", 1: "Approved", 2: "Rejected" };

export type Decision = "approve" | "reject";
/** Why a decision cannot be sent, or null when it can. A rejection has to say why, so the requester knows what to change. */
export function decisionProblem(decision: Decision, comments: string): string | null {
  const text = comments.trim();
  if (text.length > 1000) return "Keep the comment to 1,000 characters or fewer";
  if (decision === "reject" && text.length < 3) return "Say why the request is rejected";
  return null;
}

export const decisionViewPermission = (type: string) => type === "PackingDeviation" ? packingDeviationAccess.review : type === "StockDiscrepancy" ? "CanViewStockDiscrepancy" : type === "ShipmentDiscrepancy" ? "CanViewShipmentDiscrepancy" : approvalPermissions.view;
