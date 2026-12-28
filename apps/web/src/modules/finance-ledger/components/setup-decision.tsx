import type { ReactNode } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { decision } from "../lib/ledger";
import { StatusBadge } from "./ledger-frame";

interface Decidable { status: number; createdById: string; decisionReason: string | null; isInUse?: boolean }
export type Step = "approve" | "reject";

/** The two choices of a second person. Who asked is not offered to approve; the server refuses it as well. */
export function decisionItems(row: Decidable, me: string | undefined, keys: { approve: string; reject: string }, onStep: (step: Step) => void) {
  if (row.status !== decision.waiting) return [];
  return [...(row.createdById === me ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: keys.approve, onSelect: () => onStep("approve") }]),
    { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: keys.reject, onSelect: () => onStep("reject") }];
}

export function DecisionState({ row, me }: { row: Decidable; me: string | undefined }) {
  const label = row.status === decision.waiting ? "Awaiting approval" : row.status === decision.rejected ? "Rejected" : row.isInUse === undefined ? "Approved" : row.isInUse ? "In use" : "Used before";
  return <div className="whitespace-normal break-words"><StatusBadge status={row.isInUse === false && row.status === decision.approved ? decision.waiting : row.status} label={label} />
    {row.status === decision.waiting && row.createdById === me ? <div className="text-xs text-muted-foreground">Another person must approve it</div> : row.decisionReason ? <div className="text-xs text-muted-foreground">{row.decisionReason}</div> : null}</div>;
}

/** Asks before approving, or for the reason of a rejection. `save` returns why the server refused, or null. */
export function DecisionDialog({ step, title, what, rejected, keys, save, children, onClose }: { step: Step; title: string; what: string; rejected: string; keys: { approve: string; reject: string }; save: (reason: string | null) => Promise<string | null>; children?: ReactNode; onClose: () => void }) {
  if (step === "approve") return <ConfirmActionDialog title={`Approve ${title}?`} description={what} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={keys.approve} onClose={onClose}
    onConfirm={async () => { const refused = await save(null); if (!refused) toast.success("Approved"); return refused; }}>{children}</ConfirmActionDialog>;
  return <ReasonDialog title={`Reject ${title}?`} description={rejected} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={keys.reject} onClose={onClose}
    onConfirm={async (reason) => { const refused = await save(reason); if (!refused) toast.success("Rejected"); return refused; }} />;
}
