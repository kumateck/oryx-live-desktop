import { Badge } from "@/components/ui/badge";
import { ApprovalBadge } from "@/shared/approvals/approval-badge";
import { chargeState, chargeStateLabels } from "../lib/billing-rules";

/** Whether a sheet is approved, and whether its charges are settled. */
export function BillingSheetStatus({ sheet, showApprover = false }: {
  sheet: { id: string; approved: boolean; rejected: boolean; status: number }; showApprover?: boolean;
}) {
  if (sheet.status === 2) return <Badge>Paid</Badge>;
  return <ApprovalBadge approved={sheet.approved} rejected={sheet.rejected}
    request={showApprover ? { modelType: "BillingSheet", modelId: sheet.id } : undefined} />;
}

export function ChargeStateBadge({ charge }: { charge: { paid: boolean; paymentStatus: number | null } }) {
  const state = chargeState(charge);
  return <Badge variant={state === "paid" ? "default" : state === "awaiting" ? "secondary" : state === "rejected" ? "destructive" : "outline"}>{chargeStateLabels[state]}</Badge>;
}
