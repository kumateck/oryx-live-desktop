import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { LoadingRecord } from "../lib/shipping";

/** A loading record's lines: planned against loaded and damaged packs, with any shortage reason. Damaged packs went back for repackaging. */
export function LoadingRecordDetails({ record, onClose }: { record: LoadingRecord; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-4xl">
      <DialogHeader><DialogTitle>{record.code}</DialogTitle>
        <DialogDescription>{record.customerName} · {record.vehicle}{record.containerReference ? ` · ${record.containerReference}` : ""} · {record.driverName} {record.driverPhone}</DialogDescription></DialogHeader>
      <DialogBody><div className="overflow-x-auto"><table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="text-xs text-muted-foreground"><tr>{["Packing list", "Product", "Batch", "Planned", "Loaded", "Damaged", "Shortage reason"].map((label) => <th key={label} className="px-1 py-1 font-medium">{label}</th>)}</tr></thead>
        <tbody>{record.lines.map((line) => <tr key={line.id} className="border-t">
          <td className="px-1 py-1">{line.packingListCode ?? "–"}</td><td className="px-1">{line.productName ?? "–"}<span className="block text-xs text-muted-foreground">{line.packingStyle ?? ""}</span></td>
          <td className="px-1">{line.batchNumber ?? "–"}{line.isReplacement ? <span className="block text-xs text-muted-foreground">Replaces damaged packs</span> : null}</td><td className="px-1 tabular-nums">{line.plannedPacks.toLocaleString()}</td>
          <td className="px-1 tabular-nums">{line.loadedPacks.toLocaleString()}</td>
          <td className="px-1 tabular-nums">{line.damagedPacks > 0 ? line.damagedPacks.toLocaleString() : "–"}</td><td className="px-1">{line.shortageReason ?? "–"}</td>
        </tr>)}</tbody></table></div></DialogBody>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Close</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
