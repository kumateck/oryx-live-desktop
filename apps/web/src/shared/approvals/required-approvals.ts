import { useMemo } from "react";
import { z } from "zod";
import { approvalsApi, type GetApiV1ApprovalRequiredDocumentsApiResponse } from "@/shared/api/generated/approvals";

/**
 * Documents the system never approves by itself, as people call them. The server keeps the list
 * (RequiredApprovals) and refuses to submit one until Settings names somebody to approve it.
 */
export const requiredApprovalLabels = {
  PayrollRun: "payroll", CostingPriceList: "price lists", ShipmentDiscrepancy: "shipment discrepancies", StockDiscrepancy: "stock discrepancies",
  ResponseMaterial: "material test results", ResponseProductFinished: "finished product test results",
  ResponseProductIntermediateGeneral: "intermediate and bulk product test results", ResponseProductIntermediateBeta: "Beta intermediate and bulk product test results",
} as const;
export type RequiredApprovalType = keyof typeof requiredApprovalLabels;
const isRequiredType = (type: string): type is RequiredApprovalType => Object.hasOwn(requiredApprovalLabels, type);

/** Test results share one document unless a kind of test has its own, so with none at all one is enough. */
export const testResultDocument = "Response";
export const isTestResult = (type: string) => type.startsWith(testResultDocument);

const schema = z.array(z.object({ itemType: z.string(), configured: z.boolean(), approvalId: z.string().nullish() }));
export interface MissingApproval { type: RequiredApprovalType; approvalId: string | null }
export function readMissing(data: GetApiV1ApprovalRequiredDocumentsApiResponse | undefined): MissingApproval[] {
  const parsed = schema.safeParse(data ?? null);
  return parsed.success ? parsed.data.flatMap((row) => !row.configured && isRequiredType(row.itemType) ? [{ type: row.itemType, approvalId: row.approvalId ?? null }] : []) : [];
}

/** Which of these documents nobody is set up to approve. Empty while loading or unavailable: the server still refuses and says why. */
export function useMissingApprovals(): MissingApproval[] {
  const query = approvalsApi.useGetApiV1ApprovalRequiredDocumentsQuery({ module: "Approvals", subModule: "Approval documents" }, { refetchOnMountOrArgChange: true });
  return useMemo(() => readMissing(query.data), [query.data]);
}

/** Where the document is set up, and the key that page needs: a new one, or one that is there but names no required approver. */
export const setUpApproval = (type: string, approvalId: string | null) => approvalId
  ? { to: `/settings/approvals/edit/${encodeURIComponent(approvalId)}`, require: "CanEditApprovalWorkflow" }
  : { to: `/settings/approvals/create?document=${encodeURIComponent(type)}`, require: "CanCreateNewApproval" };
