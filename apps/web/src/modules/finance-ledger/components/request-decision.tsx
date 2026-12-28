import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";

type Answer = { data: string } | { error: Parameters<typeof apiErrorMessage>[0] } | { data?: never; error?: never };
export interface DecisionProps { title: string; detail: string; posts?: boolean; approving: boolean; approveKey: string; rejectKey: string; approve: () => Promise<Answer>; reject: (reason: string) => Promise<Answer>; onClose: () => void }

/** Approves or rejects a request of the ledger. Approving posts in the same step, so a refusal of the ledger shows here. */
export function RequestDecision({ title, detail, posts = true, approving, approveKey, rejectKey, approve, reject, onClose }: DecisionProps) {
  if (approving) return <ConfirmActionDialog title={`Approve: ${title}?`} description={`${detail}${posts ? " It is posted at once." : ""}`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={approveKey} onClose={onClose} onConfirm={async () => {
    const result = await approve(); if ("error" in result && result.error) return apiErrorMessage(result.error);
    toast.success("Approved"); return null;
  }} />;
  return <ReasonDialog title={`Reject: ${title}?`} description="Nothing changes in the books. It can be asked for again." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={rejectKey} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject(reason); if ("error" in result && result.error) return apiErrorMessage(result.error);
    toast.success("Rejected"); return null;
  }} />;
}
