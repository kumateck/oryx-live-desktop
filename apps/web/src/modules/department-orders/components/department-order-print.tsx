import { formatDate } from "@/shared/format/dates";
import { formatShippers, shipperSplit } from "@/shared/packing/packs";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { departmentOrderViews, type DepartmentOrderView } from "../lib/department-orders";
import type { DepartmentDemand, DepartmentOrder } from "../schemas/department-order-schema";
import { signerLines } from "@/shared/reviews/document-signers";

const columns = (perShipper: number): readonly PrintColumn<DepartmentDemand>[] => [
  { id: "no", header: "#", cell: (_row, index) => index + 1, width: "4%" },
  { id: "customer", header: "Customer", cell: (row) => [row.customer.name, row.customer.address].filter(Boolean).join(", "), width: "30%" },
  { id: "order", header: "Customer order", cell: (row) => <>{row.orderCode}{row.quotationCode ? <><br />Quotation {row.quotationCode}</> : null}</>, width: "18%" },
  { id: "ordered", header: "Ordered", cell: (row) => <>{formatShippers({ shippers: row.shippers, loose: row.loose })}<br />{row.ordered.toLocaleString()} packs</>, width: "17%" },
  { id: "remaining", header: "Still to make", cell: (row) => row.rejected ? "Rejected, not counted" : <>{formatShippers(shipperSplit(row.remaining, perShipper))}<br />{row.remaining.toLocaleString()} packs</>, width: "17%" },
  { id: "due", header: "Due", cell: (row) => formatDate(row.promised) ?? "–", width: "14%" },
];

/** The department order on paper: each product's total, then every customer who asked for it. */
export function DepartmentOrderPrint({ order, view, onClose }: { order: DepartmentOrder; view: DepartmentOrderView; onClose: () => void }) {
  return <PrintPreviewDialog title={`Production order ${order.code}`} landscape ready onClose={onClose}>
    <PrintHeader title="Production Order" reference={order.code} />
    <PrintFacts facts={[{ label: "Department", value: order.department.name }, { label: "Generation", value: order.generationCode ?? "–" },
      { label: "Raised", value: formatDate(order.createdAt) ?? "–" }, { label: "Printed", value: formatDate(new Date().toISOString()) ?? "" }]} />
    {order.lines.map((line) => <section key={line.key}>
      <h2 className="print-section">{[line.product.code, line.product.name].filter(Boolean).join(" - ")} · {line.product.packing ?? "No packing style"}</h2>
      <PrintTable caption={`Total ordered ${formatShippers(shipperSplit(line.ordered, line.product.perShipper))} (${line.ordered.toLocaleString()} packs) · still to make ${formatShippers(shipperSplit(line.remaining, line.product.perShipper))} (${line.remaining.toLocaleString()} packs)`}
        columns={columns(line.product.perShipper)} rows={line.customers} rowKey={(row, index) => `${row.orderCode}-${index}`} empty="No customer demand." />
    </section>)}
    <PrintSignatures signers={signerLines(departmentOrderViews[view].signers, order.signers)} />
  </PrintPreviewDialog>;
}
