import { useApproveDepreciationMutation, useApproveLeaseInterestMutation, useDepreciationMonthQuery, useDepreciationMonthsQuery, useLeaseInterestMonthQuery, useLeaseInterestMonthsQuery, usePrepareDepreciationMutation, usePrepareLeaseInterestMutation, usePreviewDepreciationMutation, usePreviewLeaseInterestMutation, useRejectDepreciationMutation, useRejectLeaseInterestMutation } from "../api/ledger-api";
import type { LedgerCompany } from "../lib/ledger";
import { monthRuns, type RunKind } from "../lib/month-runs";

const fresh = { refetchOnMountOrArgChange: true } as const;
export function useMonths(company: LedgerCompany, kind: RunKind) {
  const request = { ...monthRuns[kind].audit, companyId: company.id };
  const depreciation = useDepreciationMonthsQuery(request, { ...fresh, skip: kind !== "depreciation" }); const interest = useLeaseInterestMonthsQuery(request, { ...fresh, skip: kind !== "interest" });
  return kind === "depreciation" ? depreciation : interest;
}
export function useMonth(company: LedgerCompany, kind: RunKind, id: string) {
  const request = { ...monthRuns[kind].audit, companyId: company.id, id };
  const depreciation = useDepreciationMonthQuery(request, { ...fresh, skip: kind !== "depreciation" }); const interest = useLeaseInterestMonthQuery(request, { ...fresh, skip: kind !== "interest" });
  return kind === "depreciation" ? depreciation : interest;
}
/** What can be done with a month, at the addresses of its kind. */
export function useMonthActions(kind: RunKind) {
  const depreciation = { preview: usePreviewDepreciationMutation(), prepare: usePrepareDepreciationMutation(), approve: useApproveDepreciationMutation(), reject: useRejectDepreciationMutation() };
  const interest = { preview: usePreviewLeaseInterestMutation(), prepare: usePrepareLeaseInterestMutation(), approve: useApproveLeaseInterestMutation(), reject: useRejectLeaseInterestMutation() };
  return kind === "depreciation" ? depreciation : interest;
}
