import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { usePageSearch } from "@/shared/search/page-search";
import { useCustomerTransfersQuery } from "../api/customer-transfers-api";
import { customerTransferAudit, customerTransferKeys, customerTransferSchema, type CustomerTransfer } from "../lib/customer-transfers";
import { LogTransferDialog } from "./log-transfer-dialog";

const column = dataTableColumns<CustomerTransfer>();
const columns = column.columns([
  column.accessor("code", { header: "Transfer", size: 140, cell: ({ row }) => <div><div className="font-medium">{row.original.code}</div><div className="text-xs text-muted-foreground">{formatDate(row.original.transferredAt)}</div></div> }),
  column.accessor((row) => row.productName ?? "", { id: "product", header: "Product", size: 165, cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName ?? "–"}</div>
    <div className="break-words text-xs text-muted-foreground">Batch {row.original.batchNumber ?? "–"} · {row.original.packingStyle ?? "No packing style"}</div></div> }),
  column.accessor((row) => row.fromCustomerName ?? "", { id: "from", header: "From", size: 125, cell: ({ row }) => row.original.fromCustomerName ?? "–" }),
  column.accessor((row) => row.toCustomerName ?? "", { id: "to", header: "To", size: 125, cell: ({ row }) => <div className="min-w-0 break-words">{row.original.toCustomerName ?? "–"}<div className="text-xs text-muted-foreground">{row.original.toCustomerContact}</div></div> }),
  column.accessor("packs", { header: "Quantity", size: 110, cell: ({ row }) => <PackQuantity packs={row.original.packs} perShipper={row.original.packsPerShipper} /> }),
  column.accessor((row) => row.reference ?? "", { id: "reference", header: "Reference / notes", size: 120, cell: ({ row }) => <div className="min-w-0 break-words">{row.original.reference ?? "–"}<div className="text-xs text-muted-foreground">{row.original.notes}</div></div> }),
  column.accessor((row) => row.createdByName ?? "", { id: "by", header: "Logged by", size: 100, cell: ({ row }) => <div>{row.original.createdByName ?? "–"}<div className="text-xs text-muted-foreground">{formatDate(row.original.createdAt)}</div></div> }),
]);

/** Customer Transfers: packs one customer passed to another, so returns and recalls look to the customer who has them. */
export function CustomerTransfersPage() {
  const search = usePageSearch("customer transfers");
  const [logging, setLogging] = useState(false);
  const table = useServerTable({ pageSize: 30, resetKey: search });
  const query = useCustomerTransfersQuery({ ...customerTransferAudit, page: table.page, pageSize: table.pageSize, ...(search.trim() ? { searchQuery: search.trim() } : {}) });
  const parsed = useMemo(() => query.data ? customerTransferSchema.array().safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  return <section className="page-fill">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="eyebrow">FG WAREHOUSE</p><h1 className="text-xl font-semibold">Customer Transfers</h1>
        <p className="text-sm text-muted-foreground">Batches one customer passed to another. Invoices and balances stay as they are; returns and recalls look to the customer who has the packs.</p></div>
      <PermissionGuard require={customerTransferKeys.log}><Button size="sm" onClick={() => setLogging(true)}><Plus />Log Transfer</Button></PermissionGuard>
    </div>
    <ServerDataTable label="Customer transfers" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned transfers the app could not read." : null}
      emptyTitle={search.trim() ? "Nothing matches this search" : "No customer transfers"} emptyDescription="Log one when a customer tells you they passed a batch to another customer." />
    {logging ? <LogTransferDialog onClose={() => setLogging(false)} /> : null}
  </section>;
}
