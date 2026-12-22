import { useMemo, useState } from "react";
import { ClipboardCheck, Eye, Printer, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { useCustomerOrdersQuery } from "../api/commercial-transaction-api";
import { sharedNumber, commercialAudit, commercialKeys, recostable, withDetail, customerOrderPath, summarySchema, transactionStatus, transactionStatusLabel,
  type TransactionSummary } from "../lib/commercial-transactions";
import { CommercialDocumentPrint, type CommercialDocument } from "./commercial-document-print";
import { CommercialStepDialog, type CommercialStep } from "./commercial-step-dialog";
import { CurrencyTotals } from "./commercial-cells";
import { CustomerOrderTabs } from "./customer-order-tabs";
import { RecordPoDialog } from "./record-po-dialog";
import { SendPfiDialog } from "./send-pfi-dialog";

type Open = { kind: "step"; step: CommercialStep; row: TransactionSummary } | { kind: "print"; doc: CommercialDocument; row: TransactionSummary }
  | { kind: "send"; row: TransactionSummary } | { kind: "po"; row: TransactionSummary } | null;
const column = dataTableColumns<TransactionSummary>();

/** Customer Purchase Order: "Yet to send PFI" (PFI and invoice made, no matching customer PO yet) or "Approved to customer orders". */
export function CustomerOrdersPage({ approved }: { approved: boolean }) {
  const search = usePageSearch("customer purchase orders");
  const table = useServerTable({ pageSize: 20, resetKey: `${approved}|${search}` });
  const query = useCustomerOrdersQuery({ ...commercialAudit, approved, page: table.page, pageSize: table.pageSize, searchQuery: search }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? summarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  const [open, setOpen] = useState<Open>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("code", { header: "CT code", size: 120, cell: ({ row }) => <span className="font-medium">{row.original.code}</span> }),
    column.accessor((row) => sharedNumber(row.pfiCode), { id: "pfi", header: "PFI", size: 160 }),
    column.accessor((row) => sharedNumber(row.invoiceCode), { id: "invoice", header: "INV", size: 160 }),
    column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", size: 150 }),
    column.display({ id: "value", header: "Value", size: 110, cell: ({ row }) => <CurrencyTotals totals={row.original.totals} /> }),
    ...(approved ? [column.accessor((row) => row.customerPoNumber ?? "", { id: "po", header: "Customer PO",
      cell: ({ row }) => <span className="flex flex-col"><span>{row.original.customerPoNumber}</span><span className="text-xs text-muted-foreground">{formatDate(row.original.customerPoDate)}</span></span> })] : []),
    column.display({ id: "status", header: "Status", size: 190, cell: ({ row }) => <span className="flex flex-col items-start gap-0.5">
      <Badge variant={recostable(row.original.status) ? "destructive" : row.original.status === transactionStatus.awaitingApproval ? "secondary" : "default"}>{transactionStatusLabel(row.original.status)}</Badge>
      {row.original.rejectedAt && (row.original.status === transactionStatus.pfiSent || row.original.status === transactionStatus.rejected) ? <span className="text-xs text-destructive">Rejected: {row.original.rejectionReason}</span> : null}</span> }),
    column.display({ id: "actions", header: TableMenuHeader, size: 56, enableHiding: false, cell: ({ row }) => {
      const item = row.original;
      return <TableMenu label={`Actions for ${item.code}`} items={[
        { id: "view", label: "View documents", icon: Eye, to: customerOrderPath(item.id), require: withDetail(commercialKeys.viewPfi) },
        ...(item.status === transactionStatus.documented ? [{ id: "send", label: "Send PFI and packing list", icon: Send, require: commercialKeys.sendPfi, onSelect: () => setOpen({ kind: "send", row: item }) }] : []),
        ...(item.status === transactionStatus.pfiSent ? [{ id: "po", label: "Record PO", icon: ClipboardCheck, require: withDetail(commercialKeys.recordPo), onSelect: () => setOpen({ kind: "po", row: item }) }] : []),
        ...(item.status === transactionStatus.awaitingApproval ? [
          { id: "approve", label: "Approve", icon: ThumbsUp, require: commercialKeys.approve, onSelect: () => setOpen({ kind: "step", step: "approve", row: item }) },
          { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: commercialKeys.reject, onSelect: () => setOpen({ kind: "step", step: "reject", row: item }) }] : []),
        { id: "print-pfi", label: "Print PFI", icon: Printer, require: withDetail(commercialKeys.viewPfi), onSelect: () => setOpen({ kind: "print", doc: "pfi", row: item }) },
        { id: "print-packing", label: "Print packing list", icon: Printer, require: withDetail(commercialKeys.viewPfi), onSelect: () => setOpen({ kind: "print", doc: "packing", row: item }) },
        { id: "print-invoice", label: "Print invoice", icon: Printer, require: withDetail(commercialKeys.viewInvoice), onSelect: () => setOpen({ kind: "print", doc: "invoice", row: item }) },
      ]} />;
    } }),
  ]), [approved]);
  return <section className="page-fill">
    <header><h1 className="text-xl font-semibold">Customer purchase orders</h1>
      <p className="text-sm text-muted-foreground">{approved ? "Commercial transactions whose customer PO matches the approved PFI: ready for loading."
        : "The PFI, invoice and packing lists are approved first. Then the PFI and packing list go to the customer, and their purchase order is matched to the PFI."}</p></header>
    <CustomerOrderTabs />
    <ServerDataTable label={approved ? "Approved customer orders" : "Yet to send PFI"} columns={columns} rows={rows} getRowId={(row) => row.id}
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The customer purchase orders could not be read." : null}
      emptyTitle={approved ? "No approved customer orders yet" : "No PFIs waiting to be sent or reconciled"} />
    {open?.kind === "step" ? <CommercialStepDialog step={open.step} transaction={open.row} onClose={() => setOpen(null)} /> : null}
    {open?.kind === "print" ? <CommercialDocumentPrint id={open.row.id} kind={open.doc} onClose={() => setOpen(null)} /> : null}
    {open?.kind === "send" ? <SendPfiDialog transaction={open.row} onClose={() => setOpen(null)} /> : null}
    {open?.kind === "po" ? <RecordPoDialog id={open.row.id} onClose={() => setOpen(null)} /> : null}
  </section>;
}
