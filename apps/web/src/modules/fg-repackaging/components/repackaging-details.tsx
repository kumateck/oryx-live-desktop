import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { formatDateTime } from "@/shared/format/dates";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { isCustomerReturn, noteState, quantityText, sourceText, type Repackaging } from "../lib/repackaging";

/** One record: what came back and why, the transfers that sent it again, and the materials asked for to repackage it. */
export function RepackagingDetails({ record, onClose }: { record: Repackaging; onClose: () => void }) {
  const customer = isCustomerReturn(record);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader><DialogTitle>{record.code}</DialogTitle><DialogDescription>{record.productName}, batch {record.batchNumber ?? "–"}</DialogDescription></DialogHeader>
      <DialogBody className="space-y-4">
        <DetailGroup title="Sent back">
          <DetailItem label="Department" value={record.departmentName} /><DetailItem label="From" value={sourceText(record)} />
          {record.source >= 2 ? <DetailItem label="Quantity" value={quantityText(record, record.damagedQuantity)} />
            : <><DetailItem label="Damaged" value={quantityText(record, record.damagedQuantity)} /><DetailItem label="No label" value={quantityText(record, record.noLabelQuantity)} /></>}
          {customer ? <><DetailItem label="Ready to go back" value={record.repackedQuantity === null ? "Not finished" : quantityText(record, record.repackedQuantity)} /><DetailItem label="Finished" value={formatDateTime(record.completedAt)} />
            <DetailItem label="Finishing notes" value={record.completionNotes} /></>
            : <><DetailItem label="Sent again" value={quantityText(record, record.resentQuantity)} /><DetailItem label="Left to send" value={quantityText(record, record.remainingQuantity)} /></>}
          <DetailItem label="Packing style" value={record.packingStyle} />{record.packingListCode ? <DetailItem label="Packing list" value={record.packingListCode} /> : null}
          <DetailItem label="Recorded" value={[formatDateTime(record.createdAt), record.createdByName].filter(Boolean).join(" · ")} /><DetailItem label="Notes" value={record.notes} />
        </DetailGroup>
        {customer ? null : <section className="space-y-2"><h3 className="text-sm font-semibold">Transfers that sent it again</h3>
          {record.resentNotes.length ? <ul className="divide-y rounded-md border text-sm">{record.resentNotes.map((note) => <li key={note.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <span className="font-medium">{note.transferNoteNumber ?? "Transfer note"}</span><span className="text-muted-foreground">{formatDateTime(note.createdAt)}</span><span>{quantityText(record, note.quantity)}</span>
            <Badge variant={note.returned ? "destructive" : note.received ? "default" : "secondary"}>{noteState(note)}</Badge></li>)}</ul>
            : <p className="text-sm text-muted-foreground">Nothing has been sent again yet.</p>}</section>}
        <section className="space-y-2"><h3 className="text-sm font-semibold">Extra materials requested</h3>
          {record.extraMaterials.length ? <ul className="divide-y rounded-md border text-sm">{record.extraMaterials.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <span className="min-w-0 break-words font-medium">{item.materialName ?? "Unnamed material"}</span><span>{formatQuantityNumber(item.quantity, "entered")} {item.unit}</span><Badge variant="outline">{item.status}</Badge></li>)}</ul>
            : <p className="text-sm text-muted-foreground">No extra material was requested for this record.</p>}</section>
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Close</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
