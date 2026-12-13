import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { requiredApprovalLabels, setUpApproval, useMissingApprovals, type RequiredApprovalType } from "./required-approvals";

/**
 * On the page of a document the system never approves: says when Settings has nobody to approve it, and how to fix that.
 * Show it while the record still has to be submitted or approved.
 */
export function MissingApprovalNotice({ type }: { type: RequiredApprovalType }) {
  const { has } = useAccess();
  const missing = useMissingApprovals().find((item) => item.type === type);
  if (!missing) return null;
  const label = requiredApprovalLabels[type];
  const setUp = setUpApproval(type, missing.approvalId);
  return <section role="note" aria-label="Approval document needed" className="space-y-2 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm">
    <h2 className="font-semibold">No approval document is set up for {label}</h2>
    <p>Nobody can approve {label} until there is one with at least one required approver. The system does not approve {label} by itself.</p>
    {has(setUp.require) ? <Button asChild size="sm" variant="outline"><Link to={setUp.to}>Set up approval document</Link></Button>
      : <p className="text-muted-foreground">Ask someone who manages Settings → Approvals to set it up.</p>}
  </section>;
}
