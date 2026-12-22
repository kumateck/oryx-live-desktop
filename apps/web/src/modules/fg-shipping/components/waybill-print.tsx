import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable } from "@/shared/print/print-sheet";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { deliveryMethodLabel, shippers, type Waybill } from "../lib/shipping";
import { signerLines, signerRole } from "@/shared/reviews/document-signers";

/** The waybill as printed for the driver and the customer's signature. */
export function WaybillPrint({ waybill, onClose }: { waybill: Waybill; onClose: () => void }) {
  return <PrintPreviewDialog title={`Waybill · ${waybill.code ?? ""}`} note="Choose Save as PDF in the print window to keep a copy." onClose={onClose}>
    <PrintHeader title="Waybill" reference={waybill.code} />
    <PrintFacts facts={[{ label: "Customer", value: waybill.customerName ?? "–" }, { label: "Address", value: waybill.customerAddress ?? "–" },
      { label: "Transaction", value: waybill.commercialTransactionCode ?? "–" }, { label: "Loading record", value: waybill.loadingRecordCode ?? "–" },
      { label: "Delivery method", value: deliveryMethodLabel(waybill.deliveryMethod) }, { label: "Issued", value: formatDate(waybill.issuedAt) ?? "–" },
      { label: "Vehicle", value: waybill.vehicle ?? "–" }, { label: "Container", value: waybill.containerReference ?? "–" },
      { label: "Driver", value: `${waybill.driverName ?? "–"} ${waybill.driverPhone ?? ""}` }]} />
    <PrintTable rows={waybill.lines} rowKey={(line) => line.id} empty="No batches." columns={[
      { id: "list", header: "Packing list", cell: (line) => line.packingListCode ?? "–" },
      { id: "product", header: "Product", cell: (line) => `${line.productName ?? "–"}${line.packingStyle ? ` (${line.packingStyle})` : ""}` },
      { id: "batch", header: "Batch", cell: (line) => line.batchNumber ?? "–" },
      { id: "mfg", header: "MFG", cell: (line) => formatMonthYear(line.manufacturingDate) ?? "–" },
      { id: "exp", header: "EXP", cell: (line) => formatMonthYear(line.expiryDate) ?? "–" },
      { id: "shippers", header: "Shippers", cell: (line) => shippers(line.loadedPacks, line.packsPerShipper) },
      { id: "packs", header: "Packs", align: "right", cell: (line) => line.loadedPacks.toLocaleString() },
    ]} footer={<tr><td colSpan={6}>Total packs</td><td style={{ textAlign: "right" }}>{waybill.totalLoaded.toLocaleString()}</td></tr>} />
    <PrintSignatures signers={signerLines([{ label: "Dispatched by", role: signerRole.dispatched }, { label: "Driver" }, { label: "Received by", role: signerRole.received }], waybill.signers)} />
  </PrintPreviewDialog>;
}
