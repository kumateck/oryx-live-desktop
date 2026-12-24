import { Badge } from "@/components/ui/badge";
import { assetStatus, assetStatusLabel, requestStatus, requestStatusLabel } from "../lib/assets";
import { leaseStatus, leaseStatusLabel } from "../lib/leases";

export const AssetStatusBadge = ({ status }: { status: number }) => <Badge variant={status === assetStatus.inUse ? "default" : status === assetStatus.refused ? "destructive" : status === assetStatus.gone ? "outline" : "secondary"}>{assetStatusLabel(status)}</Badge>;
export const LeaseStatusBadge = ({ status }: { status: number }) => <Badge variant={status === leaseStatus.active ? "default" : status === leaseStatus.refused ? "destructive" : status === leaseStatus.ended ? "outline" : "secondary"}>{leaseStatusLabel(status)}</Badge>;

/** Where a request stands, why it was rejected, and who must act when it waits. */
export function RequestStatus({ status, reason, mine }: { status: number; reason: string | null; mine: boolean }) {
  return <div><Badge variant={status === requestStatus.approved ? "default" : status === requestStatus.rejected ? "destructive" : status === requestStatus.reversed ? "outline" : "secondary"}>{requestStatusLabel(status)}</Badge>
    {reason ? <div className="break-words text-xs text-muted-foreground">{reason}</div> : status === requestStatus.waiting && mine ? <div className="whitespace-normal text-xs text-muted-foreground">Another person must approve it</div> : null}</div>;
}
