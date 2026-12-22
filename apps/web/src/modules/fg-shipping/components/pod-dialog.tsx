import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePutApiV1ShippingWaybillsByIdPodMutation } from "../api/shipping-api";
import { podProblems } from "../lib/pod";
import { shipmentStatuses, shippingAudit, shippingKeys, type Waybill } from "../lib/shipping";

const whole = (value: string) => { const number = Number(value); return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0; };

/** Record POD: the shipment status, POD reference, who received it, notes, and the packs delivered per line. */
export function PodDialog({ waybill, onClose }: { waybill: Waybill; onClose: () => void }) {
  const [status, setStatus] = useState(waybill.shipmentStatus === null ? "" : String(waybill.shipmentStatus));
  const [reference, setReference] = useState(waybill.podReference ?? "");
  const [receivedBy, setReceivedBy] = useState(waybill.receivedBy ?? "");
  const [notes, setNotes] = useState(waybill.deliveryNotes ?? "");
  const [delivered, setDelivered] = useState<Record<string, number>>(() => Object.fromEntries(waybill.lines.map((line) => [line.id, line.deliveredPacks ?? line.loadedPacks])));
  const [problems, setProblems] = useState<string[]>([]);
  const [record, recording] = usePutApiV1ShippingWaybillsByIdPodMutation();
  const permission = usePermissionAction(shippingKeys.deliver);
  const total = waybill.lines.reduce((sum, line) => sum + (delivered[line.id] ?? 0), 0);
  const submit = async () => {
    const chosen = shipmentStatuses.find((item) => String(item.value) === status)?.value ?? null;
    const found = podProblems(chosen, waybill.totalLoaded, total, notes, waybill.lines.map((line) => ({ loaded: line.loadedPacks, delivered: delivered[line.id] ?? 0 })));
    setProblems(found);
    if (found.length > 0 || chosen === null) return;
    const denied = permission.check();
    if (denied) { setProblems([denied]); return; }
    const result = await record({ ...shippingAudit, id: waybill.id, domainEntitiesShippingRecordPodRequest: { shipmentStatus: chosen,
      podReference: reference.trim() || null, receivedBy: receivedBy.trim() || null, deliveryNotes: notes.trim() || null,
      lines: waybill.lines.map((line) => ({ lineId: line.id, deliveredPacks: delivered[line.id] ?? 0 })) } });
    if ("error" in result) { setProblems([apiErrorMessage(result.error)]); return; }
    toast.success(`Delivery recorded for ${waybill.code ?? "the waybill"}`);
    onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !recording.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader><DialogTitle>Record POD · {waybill.code}</DialogTitle><DialogDescription>{waybill.customerName} · {waybill.totalLoaded.toLocaleString()} packs sent</DialogDescription></DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <DialogBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field><FieldLabel>Shipment status</FieldLabel>
              <Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="Shipment status"><SelectValue placeholder="Choose a status" /></SelectTrigger>
                <SelectContent>{shipmentStatuses.map((item) => <SelectItem key={item.value} value={String(item.value)}>{item.label}</SelectItem>)}</SelectContent></Select></Field>
            <Field><FieldLabel htmlFor="pod-reference">POD reference</FieldLabel><Input id="pod-reference" maxLength={100} value={reference} onChange={(event) => setReference(event.target.value)} /></Field>
            <Field><FieldLabel htmlFor="pod-received">Received by</FieldLabel><Input id="pod-received" maxLength={200} value={receivedBy} onChange={(event) => setReceivedBy(event.target.value)} /></Field>
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-xs text-muted-foreground"><tr>{["Product", "Batch", "Loaded", "Delivered packs"].map((label) => <th key={label} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
            <tbody>{waybill.lines.map((line) => <tr key={line.id} className="border-t">
              <td className="px-1 py-1">{line.productName ?? "–"}<span className="block text-xs text-muted-foreground">{line.packingListCode ?? ""}</span></td>
              <td className="px-1">{line.batchNumber ?? "–"}</td><td className="px-1 tabular-nums">{line.loadedPacks.toLocaleString()}</td>
              <td className="px-1"><Input type="number" min={0} max={line.loadedPacks} step={1} className="h-8 w-24" aria-label={`Delivered packs for ${line.batchNumber ?? "batch"}`}
                value={delivered[line.id] ?? 0} onChange={(event) => setDelivered((current) => ({ ...current, [line.id]: whole(event.target.value) }))} /></td>
            </tr>)}</tbody></table></div>
          <p className="text-sm text-muted-foreground">Delivered: <span className="font-medium tabular-nums text-foreground">{total.toLocaleString()}</span> of {waybill.totalLoaded.toLocaleString()} packs</p>
          <Field><FieldLabel htmlFor="pod-notes">Delivery notes</FieldLabel><Textarea id="pod-notes" rows={2} maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} /></Field>
          {problems.length > 0 ? <ul role="alert" className="list-disc space-y-1 pl-5 text-sm text-destructive">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={recording.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={recording.isLoading}>{recording.isLoading ? "Recording…" : "Record POD"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
