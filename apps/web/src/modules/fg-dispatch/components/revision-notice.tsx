import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { formatDateTime } from "@/shared/format/dates";
import { allocationPath, needsRevision } from "../lib/dispatch";
import type { Allocation } from "../schemas/dispatch-schema";
import { RevisePackingListDialog, revisePackingListKey } from "./revise-packing-list-dialog";

/**
 * Where a packing list stands against changes to the customer's order: flagged and waiting to be revised,
 * retired by a revision, or itself the next revision of a retired list.
 */
export function RevisionNotice({ allocation }: { allocation: Allocation }) {
  const { has } = useAccess();
  const [revising, setRevising] = useState(false);
  const link = "text-primary underline-offset-2 hover:underline";
  return <>
    {needsRevision(allocation) ? <div role="status" className="flex flex-wrap items-center gap-3 rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
      <p className="min-w-0 flex-1"><span className="font-medium">The customer's order changed.</span> {allocation.revisionRequiredReason ?? "Its quotation was amended."} Revise this packing list before it goes any further; fulfilment then starts again from a new one.</p>
      {has(revisePackingListKey) ? <Button type="button" size="sm" onClick={() => setRevising(true)}>Revise packing list</Button> : null}
    </div> : null}
    {allocation.revisedAt ? <p role="status" className="rounded-md border bg-muted/50 p-3 text-sm">Retired for revision on {formatDateTime(allocation.revisedAt) ?? "a date not recorded"}. Its invoice was voided and its packs went back to their batches. The order continues on a new packing list.
      {allocation.cancellationReason ? <span className="block text-xs text-muted-foreground">{allocation.cancellationReason}</span> : null}</p> : null}
    {allocation.revisionNumber > 0 && allocation.revisionOfId ? <p className="text-sm text-muted-foreground">Revision {allocation.revisionNumber} of the order's packing list. <Link className={link} to={allocationPath(allocation.revisionOfId)}>Open the retired list</Link></p> : null}
    {revising ? <RevisePackingListDialog allocation={allocation} onClose={() => setRevising(false)} /> : null}
  </>;
}
