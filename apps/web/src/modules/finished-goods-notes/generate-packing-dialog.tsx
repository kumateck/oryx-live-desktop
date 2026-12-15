import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { allocationPath, allocationsPath } from "@/modules/fg-dispatch/public";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { fgText } from "@/shared/packing/fg-quantity";
import { audit, notePermissions, usePostApiV1ProductionOrdersAllocateFromTransferNoteByTransferNoteIdMutation, type TransferNote } from "./notes";

/**
 * Builds the packing lists for a received transfer from the customer it was made for: the server fills that
 * customer's open production orders for the product, earliest first. Packs the customer did not order become
 * general stock; an order the goods cannot fill stays open for a later production.
 * The store does not choose batches. An earlier-expiring batch asks for an authorised FEFO reason first.
 */
export function GeneratePackingDialog({ note, onClose }: { note: TransferNote; onClose: () => void }) {
  const navigate = useNavigate();
  const [generate, mutation] = usePostApiV1ProductionOrdersAllocateFromTransferNoteByTransferNoteIdMutation();
  const permission = usePermissionAction(notePermissions.generatePackingList);
  const [message, setMessage] = useState("");
  const [askReason, setAskReason] = useState(false);
  const [reason, setReason] = useState("");
  const busy = mutation.isLoading;
  const customer = note.customer;

  const submit = async () => {
    setMessage("");
    if (askReason && !reason.trim()) { setMessage("Enter the authorised reason for not using the earlier-expiring stock first."); return; }
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const result = await generate({ ...audit, transferNoteId: note.id,
      domainEntitiesProductionOrdersGeneratePackingListFromTransferNoteRequest: { fefoExceptionReason: reason.trim() || null } });
    if ("error" in result) {
      if (apiErrorCode(result.error) === "FinishedGoods.Fefo") setAskReason(true);
      setMessage(apiErrorMessage(result.error));
      return;
    }
    const made = result.data ?? [];
    if (made.length === 0) {
      toast.success("No order needed these goods", { description: `${customer?.name ?? "The customer"} has no open order for this product, so the transfer is now general stock.` });
      onClose();
      return;
    }
    toast.success(made.length === 1 ? "Packing list generated" : `${made.length} packing lists generated`,
      { description: `From transfer ${note.number ?? note.batchNumber ?? ""} for ${customer?.name ?? "the customer"}. Each is waiting for approval.` });
    onClose();
    const [only] = made;
    void navigate(made.length === 1 && only ? allocationPath(only) : `${allocationsPath}?type=0`);
  };

  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-xl">
      <DialogHeader><DialogTitle>Generate packing list · {note.productName}</DialogTitle>
        <DialogDescription>Batch {note.batchNumber ?? "–"}. The packing list is built from this transfer for {customer?.name ?? "its customer"}'s open production orders, earliest delivery first. Packs the customer did not order become general stock; an order this cannot fill stays open for a later production.</DialogDescription></DialogHeader>
      <form noValidate className="flex min-h-0 min-w-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); void submit(); }}>
        <DialogBody className="space-y-3">
          <KeyFacts><KeyFact label="Customer" value={customer?.name ?? "None"} /><KeyFact label="Available to pack" value={fgText(note.available, note.layout)} /></KeyFacts>
          {askReason ? <div className="space-y-1.5"><Label htmlFor="fefo-reason">Authorised FEFO exception reason</Label>
            <Textarea id="fefo-reason" value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} /></div> : null}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || !customer}>{busy ? <><Spinner />Generating…</> : "Generate packing list"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
