import { Badge } from "@/components/ui/badge";

/** Where a record's approval stands. `rejected` is the server's mark, cleared when the record is submitted again. */
export function ApprovalBadge({ approved, rejected, approvedLabel = "Approved", waitingLabel = "Awaiting approval" }: {
  approved: boolean; rejected: boolean; approvedLabel?: string; waitingLabel?: string;
}) {
  if (approved) return <Badge variant="secondary">{approvedLabel}</Badge>;
  return rejected ? <Badge variant="destructive">Rejected</Badge> : <Badge variant="outline">{waitingLabel}</Badge>;
}
