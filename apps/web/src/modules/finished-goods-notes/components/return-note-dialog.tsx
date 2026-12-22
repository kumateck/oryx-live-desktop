import { toast } from "sonner";
import { ReasonDialog } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { audit, notePermissions, useReturnTransferNoteMutation, type TransferNote } from "../notes";

/** Sends a whole transfer back to the department because it was sent by mistake. Only before it is received, so no stock moves. */
export function ReturnNoteDialog({ note, onClose }: { note: TransferNote; onClose: () => void }) {
  const [send] = useReturnTransferNoteMutation();
  const department = note.department ?? "the department";
  return <ReasonDialog title={`Return ${note.number ?? "this transfer"} to ${department}?`} label="Reason" maxLength={500} confirmLabel="Return to department" busyLabel="Returning…"
    description={`The whole transfer of ${note.productName}, batch ${note.batchNumber ?? "–"}, goes back. Nothing enters stock, and ${department} can send a new one.`}
    require={notePermissions.return} onClose={onClose} onConfirm={async (reason) => {
      const result = await send({ ...audit, id: note.id, domainEntitiesFinishedGoodsReturnTransferNoteRequest: { reason } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`${note.number ?? "Transfer"} returned to ${department}`);
      return null;
    }} />;
}
