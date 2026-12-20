import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useCopyQuotationMutation, useDeleteQuotationMutation, useHoldQuotationMutation, useReleaseQuotationMutation } from "../api/quotation-api";
import { audit, editQuotationPath, quotationPermissions } from "../lib/quotations";

export type QuotationDialog = { kind: "hold" | "release" | "copy" | "remove"; id: string; code: string } | null;

/** Hold and Release ask for their note; Copy and Delete are confirmed. Each checks its key again before it is sent. */
export function QuotationDialogs({ dialog, onClose, onRemoved }: { dialog: QuotationDialog; onClose: () => void; onRemoved?: () => void }) {
  const navigate = useNavigate();
  const [hold] = useHoldQuotationMutation();
  const [release] = useReleaseQuotationMutation();
  const [copy] = useCopyQuotationMutation();
  const [remove] = useDeleteQuotationMutation();
  if (!dialog) return null;
  const { id, code } = dialog;
  const note = (held: boolean) => async (text: string) => {
    const result = await (held ? hold : release)({ ...audit, id, domainEntitiesCustomersCrmQuotationNoteRequest: { note: text } });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(held ? `${code} is on hold` : `${code} is released`);
    return null;
  };
  if (dialog.kind === "hold") return <ReasonDialog require={quotationPermissions.hold} title={`Hold ${code}?`} label="Note" placeholder="Why the quotation is held"
    description="While it is on hold the quotation allows no other action. Its demand stays on Production Orders with the status Hold." confirmLabel="Hold quotation" busyLabel="Holding…" onClose={onClose} onConfirm={note(true)} />;
  if (dialog.kind === "release") return <ReasonDialog require={quotationPermissions.hold} title={`Release ${code}?`} label="Note" placeholder="Why the quotation is released"
    description="The quotation can be used again." confirmLabel="Release quotation" busyLabel="Releasing…" onClose={onClose} onConfirm={note(false)} />;
  if (dialog.kind === "copy") return <ConfirmActionDialog require={quotationPermissions.create} destructive={false} title={`Copy ${code} to a new draft?`}
    description="The new draft has the same customer, delivery date, products and notes, dated today." confirmLabel="Copy to draft" busyLabel="Copying…" onClose={onClose}
    onConfirm={async () => { const result = await copy({ ...audit, id }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${result.data.code ?? "The copy"} saved as a draft`); if (result.data.id) void navigate(editQuotationPath(result.data.id)); return null; }} />;
  return <ConfirmActionDialog require={quotationPermissions.remove} title={`Delete ${code}?`} description="The draft quotation is deleted." confirmLabel="Delete" busyLabel="Deleting…" onClose={onClose}
    onConfirm={async () => { const result = await remove({ ...audit, id }); if ("error" in result) return apiErrorMessage(result.error); toast.success(`${code} deleted`); onRemoved?.(); return null; }} />;
}
