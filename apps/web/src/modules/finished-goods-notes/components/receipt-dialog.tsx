import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { audit, notePermissions, useAdjustReceiptMutation, useApproveTransferNoteMutation, type TransferNote } from "../notes";
import { breakdownText, countedIn, packsOf, receiptBody, receiptDefaults, receiptLines, receiptSchema, type ReceiptLine, type ReceiptMode, type ReceiptValues } from "../lib/receipt";
import { ReceiptTotal } from "./receipt-total";

/** Quarantine and Rejected are shown only on an old receipt that has them, so its figures can still be corrected. */
function receiptFields(note: TransferNote, mode: ReceiptMode, lines: readonly ReceiptLine[]): WizardField<ReceiptValues>[] {
  const unit = countedIn(note.layout);
  const old = mode === "adjust" && note.quarantined + note.rejected > 0;
  return [
    { type: InputTypes.NUMBER, name: "physical", label: "Physical Count (packs)", description: breakdownText(lines, "physical"), min: 0, step: 1, className: "md:col-span-2" },
    { type: InputTypes.NUMBER, name: "damaged", label: `Damaged (${unit})`, description: breakdownText(lines, "damaged"), min: 0, step: 1 },
    { type: InputTypes.NUMBER, name: "noLabel", label: `No label (${unit})`, description: breakdownText(lines, "noLabel"), min: 0, step: 1 },
    ...(old ? [{ type: InputTypes.NUMBER, name: "quarantined", label: "Quarantine (packs)", description: breakdownText(lines, "quarantined"), min: 0, step: 1 }, { type: InputTypes.NUMBER, name: "rejected", label: "Rejected (packs)", description: breakdownText(lines, "rejected"), min: 0, step: 1 }] as const : []),
    { type: InputTypes.TEXTAREA, name: "notes", label: "Receipt / Discrepancy Notes", className: "md:col-span-2" },
  ];
}
const packText = (value: number | null) => value === null ? "–" : `${formatCount(value)} ${value === 1 ? "pack" : "packs"}`;

/**
 * Confirm Receipt on a pending transfer, and Adjust on a received one, in the same dialog. Confirming is final:
 * no approval document follows. Damaged and unlabelled shippers go back to the department for repackaging; the rest is saleable.
 */
export function ReceiptDialog({ note, mode, onClose }: { note: TransferNote; mode: ReceiptMode; onClose: () => void }) {
  const [approve, approving] = useApproveTransferNoteMutation();
  const [adjust, adjusting] = useAdjustReceiptMutation();
  const permission = usePermissionAction(mode === "approve" ? notePermissions.approve : notePermissions.adjust);
  const me = useCurrentUser()?.name ?? null;
  const [message, setMessage] = useState("");
  const schema = useMemo(() => receiptSchema(note, mode), [note, mode]);
  const form = useForm<ReceiptValues>({ resolver: zodResolver(schema), defaultValues: receiptDefaults(note, mode) });
  const [physical, damaged, noLabel, quarantined, rejected] = useWatch({ control: form.control, name: ["physical", "damaged", "noLabel", "quarantined", "rejected"] });
  const sent = packsOf(note.total, note.layout);
  const lines = useMemo(() => receiptLines(note, { physical, damaged, noLabel, quarantined, rejected }), [note, physical, damaged, noLabel, quarantined, rejected]);
  const fields = useMemo(() => receiptFields(note, mode, lines), [note, mode, lines]);
  const back = (Number.isFinite(damaged) ? damaged : 0) + (Number.isFinite(noLabel) ? noLabel : 0);
  const busy = approving.isLoading || adjusting.isLoading;
  const submit = form.handleSubmit(async (values) => {
    setMessage("");
    const body = receiptBody(note, values);
    if (!body) return;
    const { quarantined, rejected, ...counted } = body;
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const result = mode === "approve" ? await approve({ id: note.id, ...counted })
      : await adjust({ ...audit, id: note.id, domainEntitiesProductionSchedulesAdjustTransferNoteReceiptRequest: { ...counted, quarantined, rejected, notes: body.notes ?? "", seenQuantityReceived: note.received, seenQuarantined: note.quarantined } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(mode === "approve" ? `Receipt of ${note.productName} confirmed` : `Receipt of ${note.productName} adjusted`, { description: `${packText(packsOf(body.quantityReceived, note.layout))} saleable in the finished goods store.${body.damaged + body.noLabel > 0 ? ` The rest is back with ${note.department ?? "the department"} for repackaging.` : ""}` });
    onClose();
  });
  const title = mode === "approve" ? "Confirm Receipt" : "Adjust Receipt";
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>{title} · {note.number ?? note.productName}</DialogTitle>
        <DialogDescription>{note.productName}, batch {note.batchNumber ?? "–"}.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-3">
          <DetailGroup title="Transfer">
            <DetailItem label="Total Transferred" value={<div><div>{packText(sent)}</div>{sent !== null && note.perShipper ? <div className="text-xs text-muted-foreground">{formatShippers(shipperSplit(sent, note.perShipper))}</div> : null}</div>} />
            <DetailItem label="From Department" value={note.department ?? note.from} />
            <DetailItem label="Receiving By" value={mode === "approve" ? me : note.receivedBy ?? me} />
          </DetailGroup>
          <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
          <ReceiptTotal lines={lines}>{back > 0 ? <p className="text-xs">{formatCount(back)} {countedIn(note.layout)} will go back to {note.department ?? "the department that sent them"} for repackaging and will not be stock.</p> : null}</ReceiptTotal>
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? <><Spinner />Saving…</> : "Confirm Receipt"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
