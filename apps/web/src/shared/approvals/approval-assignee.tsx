import { skipToken } from "@reduxjs/toolkit/query";
import { approvalsApi } from "@/shared/api/generated/approvals";
import { useAccess } from "@/shared/auth/use-access";

export type ApprovalRequest = { modelType: string; modelId: string };

/** Inline status for one request the signed-in person raised. */
export function ApprovalAssignee({ modelType, modelId, showPending = false }: ApprovalRequest & { showPending?: boolean }) {
  const { has } = useAccess();
  const args = has("CanViewOwnApprovalRouting") && modelId
    ? { modelType, modelId, module: "Approvals", subModule: "Request status" } : skipToken;
  const endpoint = approvalsApi.endpoints.getOwnApprovalRouting;
  const query = endpoint.useQueryState(args);
  endpoint.useQuerySubscription(args, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    pollingInterval: query.currentData ? 30_000 : 0,
    skipPollingIfUnfocused: true,
  });
  if (query.isError || !query.currentData?.pending) return null;
  const assignees = query.currentData.assignees ?? [];
  return <span role="status" className="min-w-0 break-words text-sm text-muted-foreground">
    {showPending ? <><span className="font-medium text-foreground">Pending approval</span>{" · "}</> : null}
    {assignees.length ? <>Waiting on <strong className="font-medium text-foreground">{assignees.join(", ")}</strong></>
      : "Approver name unavailable"}
  </span>;
}
