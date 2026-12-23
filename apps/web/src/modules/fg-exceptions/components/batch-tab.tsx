import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useBatchChoices, useBatchHistory } from "../hooks/use-batches";
import { exceptionStatuses, exceptionTypeLabel, type BatchHistory } from "../lib/exceptions";

const stock = dataTableColumns<BatchHistory["stocks"][number]>();
const stockColumns = stock.columns([
  stock.accessor("transferNoteNumber", { header: "Transfer note", cell: ({ row }) => <div>{row.original.transferNoteNumber ?? "–"}<div className="text-xs text-muted-foreground">{row.original.packingStyle}</div></div> }),
  stock.accessor("receivedPacks", { header: "Received", cell: ({ row }) => <PackQuantity packs={row.original.receivedPacks} perShipper={row.original.packsPerShipper} /> }),
  stock.accessor("freePacks", { header: "Free", cell: ({ row }) => <PackQuantity packs={row.original.freePacks} perShipper={row.original.packsPerShipper} /> }),
  stock.accessor("reservedPacks", { header: "Reserved", cell: ({ row }) => <PackQuantity packs={row.original.reservedPacks} perShipper={row.original.packsPerShipper} /> }),
  stock.accessor("restrictedPacks", { header: "Restricted", cell: ({ row }) => <PackQuantity packs={row.original.restrictedPacks} perShipper={row.original.packsPerShipper} /> }),
]);
const consignment = dataTableColumns<BatchHistory["consignments"][number]>();
const consignmentColumns = consignment.columns([
  consignment.accessor("customerName", { header: "Customer", cell: ({ row }) => row.original.customerName ?? "–" }),
  consignment.accessor("waybillCode", { header: "Waybill", cell: ({ row }) => <div>{row.original.waybillCode ?? "–"}<div className="text-xs text-muted-foreground">{row.original.packingListCode}</div></div> }),
  consignment.accessor("invoiceNumber", { header: "Invoice", cell: ({ row }) => row.original.invoiceNumber ?? "–" }),
  consignment.accessor("dispatchedAt", { header: "Dispatched", cell: ({ row }) => formatDate(row.original.dispatchedAt) ?? "–" }),
  consignment.accessor("dispatchedPacks", { header: "Sent", cell: ({ row }) => <PackQuantity packs={row.original.dispatchedPacks} perShipper={row.original.packsPerShipper} /> }),
  consignment.accessor("receivedPacks", { header: "Received", cell: ({ row }) => row.original.deliveredAt ? <PackQuantity packs={row.original.receivedPacks} perShipper={row.original.packsPerShipper} /> : "Not confirmed" }),
]);
const holding = dataTableColumns<BatchHistory["holdings"][number]>();
const holdingColumns = holding.columns([
  holding.accessor("customerName", { header: "Customer", cell: ({ row }) => <div>{row.original.customerName ?? "–"}<div className="text-xs text-muted-foreground">{row.original.packingStyle}</div></div> }),
  holding.accessor("heldPacks", { header: "Has now", cell: ({ row }) => <PackQuantity packs={row.original.heldPacks} perShipper={row.original.packsPerShipper} /> }),
  holding.accessor("returnedPacks", { header: "Returned", cell: ({ row }) => <PackQuantity packs={row.original.returnedPacks} perShipper={row.original.packsPerShipper} /> }),
  holding.accessor("transferredInPacks", { header: "From other customers", cell: ({ row }) => <PackQuantity packs={row.original.transferredInPacks} perShipper={row.original.packsPerShipper} /> }),
  holding.accessor("transferredOutPacks", { header: "To other customers", cell: ({ row }) => <PackQuantity packs={row.original.transferredOutPacks} perShipper={row.original.packsPerShipper} /> }),
]);
const exception = dataTableColumns<BatchHistory["exceptions"][number]>();
const exceptionColumns = exception.columns([
  exception.accessor("code", { header: "Record", cell: ({ row }) => <div>{row.original.code}<div className="text-xs text-muted-foreground">{formatDate(row.original.createdAt)}</div></div> }),
  exception.accessor("type", { header: "Type", cell: ({ row }) => exceptionTypeLabel(row.original.type) }),
  exception.accessor("customerName", { header: "Customer", cell: ({ row }) => row.original.customerName ?? "Our store" }),
  exception.accessor("packs", { header: "Quantity", cell: ({ row }) => <PackQuantity packs={row.original.packs} perShipper={row.original.packsPerShipper} /> }),
  exception.accessor("status", { header: "Status", cell: ({ row }) => exceptionStatuses[row.original.status] ?? "–" }),
]);
const transfer = dataTableColumns<BatchHistory["transfers"][number]>();
const transferColumns = transfer.columns([
  transfer.accessor("code", { header: "Transfer", cell: ({ row }) => <div>{row.original.code ?? "–"}<div className="text-xs text-muted-foreground">{formatDate(row.original.transferredAt)}</div></div> }),
  transfer.accessor("fromCustomerName", { header: "From", cell: ({ row }) => row.original.fromCustomerName ?? "–" }),
  transfer.accessor("toCustomerName", { header: "To", cell: ({ row }) => <div>{row.original.toCustomerName ?? "–"}<div className="text-xs text-muted-foreground">{row.original.toCustomerContact}</div></div> }),
  transfer.accessor("packs", { header: "Quantity", cell: ({ row }) => <PackQuantity packs={row.original.packs} perShipper={row.original.packsPerShipper} /> }),
  transfer.accessor("reference", { header: "Reference", cell: ({ row }) => row.original.reference ?? "–" }),
]);

/** Search a batch number and see everything about it: our stock, every waybill and invoice, who has it now, exceptions and transfers. */
export function BatchTab() {
  const [params, setParams] = useSearchParams();
  const batchId = params.get("batch");
  const choices = useBatchChoices();
  const { history, loading, error, refetch } = useBatchHistory(batchId);
  const chosen = useMemo(() => batchId ? { value: batchId, label: history ? `${history.batchNumber ?? "No number"} · ${history.productName ?? "Unnamed product"}` : "Loading batch…" } : null, [batchId, history]);
  return <div className="min-h-0 space-y-4 overflow-y-auto">
    <div className="max-w-xl"><SearchableSelect label="Batch number" loadOptions={choices} value={chosen} placeholder="Search by batch number" searchPlaceholder="Type the batch number" emptyMessage="Type part of a batch number"
      onChange={(option) => setParams((current) => { const next = new URLSearchParams(current); if (option) next.set("batch", option.value); else next.delete("batch"); return next; }, { replace: true })} /></div>
    {error ? <div role="alert" className="space-y-2 text-sm text-destructive"><p>{error}</p><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
    {loading ? <DetailPageSkeleton label="Loading batch" groups={3} /> : null}
    {history ? <>
      {history.recallCode ? <Badge variant="destructive">{history.recallOpen ? "Being recalled" : "Recalled"} · {history.recallCode}</Badge> : null}
      <KeyFacts><KeyFact label="Product" value={history.productName ?? "–"} note={history.productCode} /><KeyFact label="Department" value={history.departmentName ?? "–"} />
        <KeyFact label="MFG" value={formatMonthYear(history.manufacturingDate) ?? "–"} /><KeyFact label="EXP" value={formatMonthYear(history.expiryDate) ?? "–"} /></KeyFacts>
      <h2 className="text-sm font-semibold">With customers now</h2>
      <ClientDataTable label="Customers with this batch" columns={holdingColumns} rows={history.holdings} getRowId={(row) => `${row.customerId}|${row.finishedGoodsTransferNoteId}`} fill={false} emptyTitle="No customer has this batch" />
      <h2 className="text-sm font-semibold">Waybills and invoices</h2>
      <ClientDataTable label="Waybills of this batch" columns={consignmentColumns} rows={history.consignments} getRowId={(row) => `${row.packingListId}|${row.finishedGoodsTransferNoteId}|${row.waybillCode ?? ""}`} fill={false} emptyTitle="Nothing has been dispatched" />
      <h2 className="text-sm font-semibold">Our store</h2>
      <ClientDataTable label="Store stock of this batch" columns={stockColumns} rows={history.stocks} getRowId={(row) => row.finishedGoodsTransferNoteId} fill={false} emptyTitle="Nothing was received" />
      <h2 className="text-sm font-semibold">Returns and exceptions</h2>
      <ClientDataTable label="Exceptions of this batch" columns={exceptionColumns} rows={history.exceptions} getRowId={(row) => row.id} fill={false} emptyTitle="No exceptions" />
      <h2 className="text-sm font-semibold">Customer transfers</h2>
      <ClientDataTable label="Customer transfers of this batch" columns={transferColumns} rows={history.transfers} getRowId={(row) => row.id} fill={false} emptyTitle="No customer transfers" />
    </> : null}
  </div>;
}
