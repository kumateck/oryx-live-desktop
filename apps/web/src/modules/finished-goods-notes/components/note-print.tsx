import { RichTextView } from "@/shared/rich-text/rich-text-view";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable } from "@/shared/print/print-sheet";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { formatCount } from "@/shared/packing/packs";
import type { TransferNote } from "../notes";
import { countedIn, packsOf, shippersOf } from "../lib/receipt";
import { signerLines, signerRole } from "@/shared/reviews/document-signers";

const packs = (value: number, note: TransferNote) => { const count = packsOf(value, note.layout); return count === null ? "–" : formatCount(count); };
const shippers = (value: number, note: TransferNote) => { const count = shippersOf(value, note.layout); return count === null ? "–" : formatCount(count); };

/** The transfer note as printed: what was sent and, once received, what the store counted and set aside. */
export function NotePrint({ note, onClose }: { note: TransferNote; onClose: () => void }) {
  return <PrintPreviewDialog title={note.number ?? note.productName} onClose={onClose}>
    <PrintHeader title="Finished Goods Transfer Note" reference={note.number} />
    <PrintFacts facts={[{ label: "Department", value: note.department ?? note.from }, { label: "Date", value: formatDate(note.createdAt) }, { label: "Status", value: note.approved ? "Approved" : note.returned ? "Returned" : "Pending" },
      { label: "Received", value: note.approved ? formatDate(note.receivedAt) : null }]} />
    <PrintTable caption="Transfer" rowKey={() => note.id} rows={[note]} empty="Nothing transferred" columns={[
      { id: "product", header: "Product", cell: (row) => row.productName },
      { id: "batch", header: "Batch", cell: (row) => row.batchNumber ?? "–" },
      { id: "dates", header: "Mfg / Exp", cell: (row) => `${formatMonthYear(row.made) ?? "–"} / ${formatMonthYear(row.expires) ?? "–"}` },
      { id: "packing", header: "Packing Style", cell: (row) => `${row.packing ?? "–"}${row.perShipper ? ` · ${row.perShipper} per shipper` : ""}` },
      { id: "sent", header: "Transferred (packs)", align: "right", cell: (row) => packs(row.total, row) },
      { id: "count", header: "Physical (packs)", align: "right", cell: (row) => row.approved ? packs(row.physicalCount, row) : "" },
      { id: "aside", header: `Damaged / No label (${countedIn(note.layout)})`, align: "right", cell: (row) => row.approved ? `${shippers(row.damaged, row)} / ${shippers(row.noLabel, row)}` : "" },
      // Only receipts made before 21 December 2026 have these.
      ...(note.quarantined + note.rejected > 0 ? [{ id: "old", header: "Quarantine / Rejected (packs)", align: "right" as const, cell: (row: TransferNote) => `${packs(row.quarantined, row)} / ${packs(row.rejected, row)}` }] : []),
      { id: "received", header: "Received (packs)", align: "right", cell: (row) => row.approved ? packs(row.received, row) : "" },
    ]} />
    {note.notes ? <PrintFacts facts={[{ label: "Receipt / Discrepancy Notes", value: <RichTextView html={note.notes} /> }]} /> : null}
    <PrintSignatures signers={signerLines([{ label: "Transferred by", role: signerRole.prepared }, { label: "Receiving Supervisor", role: signerRole.received }], note.signers)} />
  </PrintPreviewDialog>;
}
