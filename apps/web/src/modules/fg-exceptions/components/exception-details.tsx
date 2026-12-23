import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { formatCount } from "@/shared/packing/packs";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { exceptionStatuses, exceptionTypeLabel, packPlaces, shipmentStatuses, type FgException } from "../lib/exceptions";

/** One record: what came in and why, where its packs are now, the department's work and the waybills that sent them back. */
export function ExceptionDetails({ record, onClose }: { record: FgException; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader><DialogTitle>{record.code} · {exceptionTypeLabel(record.type)}</DialogTitle><DialogDescription>{record.productName}, batch {record.batchNumber ?? "–"}</DialogDescription></DialogHeader>
      <DialogBody className="space-y-4">
        <DetailGroup title="Record">
          <DetailItem label="Status" value={<Badge variant="secondary">{exceptionStatuses[record.status] ?? "–"}</Badge>} />
          <DetailItem label="Quantity" value={<PackQuantity packs={record.packs} perShipper={record.packsPerShipper} />} />
          <DetailItem label="Customer" value={record.customerName ?? "None, from our store"} />
          {record.originalWaybill ? <DetailItem label="Original waybill" value={[record.originalWaybill, record.packingListCode].filter(Boolean).join(" · ")} /> : null}
          <DetailItem label="Packing style" value={record.packingStyle} /><DetailItem label="Reason" value={record.reason} /><DetailItem label="Notes" value={record.notes} />
          <DetailItem label="Recorded" value={[formatDateTime(record.createdAt), record.createdByName].filter(Boolean).join(" · ")} />
          {record.cancellationReason ? <DetailItem label="Cancelled because" value={record.cancellationReason} /> : null}
          {record.destructionEvidence ? <DetailItem label="Destruction" value={[formatDate(record.destroyedAt), record.destructionEvidence].filter(Boolean).join(" · ")} /> : null}
        </DetailGroup>
        {packPlaces(record).length > 0 ? <DetailGroup title="Where the packs are">{packPlaces(record).map((place) =>
          <DetailItem key={place.label} label={place.label} value={<PackQuantity packs={place.packs} perShipper={record.packsPerShipper} />} />)}</DetailGroup> : null}
        {record.repackagings.length > 0 ? <DetailGroup title="Repackaging and rework">{record.repackagings.map((item) =>
          <DetailItem key={item.id} label={`${item.code ?? "Record"} · ${item.rework ? "Rework" : "Repackaging"}`}
            value={`${formatCount(item.packs)} packs · ${item.completedAt ? `finished ${formatDate(item.completedAt) ?? ""}, ${formatCount(item.repackedPacks ?? 0)} recovered` : "not finished"}`} />)}</DetailGroup> : null}
        {record.shipments.length > 0 ? <DetailGroup title="Sent back">{record.shipments.map((item) =>
          <DetailItem key={item.id} label={item.waybillCode ?? "Waybill"} value={`${formatCount(item.packs)} packs · ${shipmentStatuses[item.status] ?? "–"}`} />)}</DetailGroup> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Close</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
