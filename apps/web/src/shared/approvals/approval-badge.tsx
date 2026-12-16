import { Badge } from "@/components/ui/badge";
import { ApprovalAssignee, type ApprovalRequest } from "./approval-assignee";

/** Where a record's approval stands. `rejected` is the server's mark, cleared when the record is submitted again. */
export function ApprovalBadge({ approved, rejected, approvedLabel = "Approved", waitingLabel = "Awaiting approval", request }: {
  approved: boolean; rejected: boolean; approvedLabel?: string; waitingLabel?: string;
  request?: ApprovalRequest | undefined;
}) {
  if (approved) return <Badge variant="secondary">{approvedLabel}</Badge>;
  if (rejected) return <Badge variant="destructive">Rejected</Badge>;
  const badge = <Badge variant="outline">{waitingLabel}</Badge>;
  return request ? <span className="inline-flex min-w-0 flex-wrap items-center gap-2">{badge}<ApprovalAssignee {...request} /></span> : badge;
}
