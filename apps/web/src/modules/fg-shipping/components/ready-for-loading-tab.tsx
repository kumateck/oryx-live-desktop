import { useMemo, useState } from "react";
import { Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGetApiV1ShippingReadyForLoadingQuery } from "../api/shipping-api";
import { readyForLoadingSchema, shippingAudit, shippingKeys, type ReadyForLoading } from "../lib/shipping";
import { LoadingRecordDialog } from "./loading-record-dialog";

const column = dataTableColumns<ReadyForLoading>();

/** Tab 1: commercial transactions whose packing lists still have packs to load, before or after they are approved. */
export function ReadyForLoadingTab() {
  const query = useGetApiV1ShippingReadyForLoadingQuery({ ...shippingAudit });
  const parsed = useMemo(() => query.data ? readyForLoadingSchema.safeParse(query.data) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const [loading, setLoading] = useState<ReadyForLoading | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.code ?? "", { id: "code", header: "Transaction", size: 150, cell: ({ row }) => <span className="font-medium">{row.original.code ?? "–"}</span> }),
    column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", cell: ({ row }) => row.original.customerName ?? "–" }),
    column.accessor((row) => row.packingLists.join(", "), { id: "lists", header: "Packing lists", cell: ({ row }) => <span className="break-words">{row.original.packingLists.join(", ") || "–"}</span> }),
    column.accessor((row) => row.lines.reduce((sum, line) => sum + line.plannedPacks, 0), { id: "packs", header: "Packs to load", size: 130,
      cell: ({ row, getValue }) => { const owed = row.original.owed.reduce((sum, item) => sum + item.packs, 0);
        return <span className="tabular-nums">{getValue().toLocaleString()}{owed > 0 ? <span className="block text-xs text-destructive">{owed.toLocaleString()} damaged to replace</span> : null}</span>; } }),
    column.accessor((row) => row.status ?? "", { id: "status", header: "Status", size: 150, cell: ({ row }) => <span className="flex flex-col items-start gap-1"><Badge variant="secondary">{row.original.status ?? "Ready for Loading"}</Badge>
        {row.original.orderApproved ? null : <span className="text-xs text-muted-foreground">Order not approved yet</span>}</span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.code ?? "transaction"}`} items={[
      { id: "load", label: "Create Loading Record", icon: Truck, require: shippingKeys.load, onSelect: () => setLoading(row.original) },
    ]} /> }),
  ]), []);
  return <>
    <ClientDataTable label="Transactions ready for loading" columns={columns} rows={rows} getRowId={(row) => row.commercialTransactionId}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned transactions the app could not read." : null}
      emptyTitle="Nothing to load" emptyDescription="Costed commercial transactions appear here until all their packs are loaded and damaged packs are replaced." />
    {loading ? <LoadingRecordDialog transaction={loading} onClose={() => setLoading(null)} /> : null}
  </>;
}
