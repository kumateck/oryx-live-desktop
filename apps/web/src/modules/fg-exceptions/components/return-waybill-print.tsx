import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { formatCount, formatShippers, shipperSplit } from "@/shared/packing/packs";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable } from "@/shared/print/print-sheet";
import { shipmentPacks, type ReturnShipment } from "../lib/exceptions";

/** The waybill for goods sent back to a customer, as printed for the driver and the customer's signature. */
export function ReturnWaybillPrint({ shipment, onClose }: { shipment: ReturnShipment; onClose: () => void }) {
  return <PrintPreviewDialog title={`Waybill · ${shipment.waybillCode ?? ""}`} note="Choose Save as PDF in the print window to keep a copy." onClose={onClose}>
    <PrintHeader title="Waybill" reference={shipment.waybillCode} />
    <PrintFacts facts={[{ label: "Customer", value: shipment.customerName ?? "–" }, { label: "Address", value: shipment.deliveryAddress ?? "–" }, { label: "Telephone", value: shipment.customerPhone ?? "–" },
      { label: "Loading record", value: shipment.code }, { label: "Loaded", value: formatDate(shipment.loadedAt) ?? "–" }, { label: "Vehicle", value: shipment.vehicle ?? "–" },
      { label: "Driver", value: `${shipment.driverName ?? "–"} ${shipment.driverPhone ?? ""}` }, { label: "Loading supervisor", value: shipment.loadingSupervisorName ?? "–" }, { label: "Charge", value: "Returned goods sent back, no charge" }]} />
    <PrintTable rows={shipment.lines} rowKey={(line) => line.exceptionId} empty="No batches." columns={[
      { id: "record", header: "Return", cell: (line) => line.exceptionCode ?? "–" },
      { id: "product", header: "Product", cell: (line) => `${line.productName ?? "–"}${line.packingStyle ? ` (${line.packingStyle})` : ""}` },
      { id: "batch", header: "Batch", cell: (line) => line.batchNumber ?? "–" }, { id: "exp", header: "EXP", cell: (line) => formatMonthYear(line.expiryDate) ?? "–" },
      { id: "shippers", header: "Shippers", cell: (line) => formatShippers(shipperSplit(line.packs, line.packsPerShipper)) },
      { id: "packs", header: "Packs", align: "right", cell: (line) => formatCount(line.packs) },
    ]} footer={<tr><td colSpan={5}>Total packs</td><td style={{ textAlign: "right" }}>{formatCount(shipmentPacks(shipment))}</td></tr>} />
    <PrintSignatures roles={["Dispatched by", "Driver", "Received by"]} />
  </PrintPreviewDialog>;
}
