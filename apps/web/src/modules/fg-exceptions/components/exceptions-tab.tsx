import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Ban, Eye, Flame, PackageOpen, Truck, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { shippingKeys } from "@/modules/fg-shipping/public";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { useCancelExceptionMutation, useExceptionsQuery } from "../api/exceptions-api";
import { dispositions, exceptionAudit, exceptionKeys, exceptionSchema, exceptionStatuses, exceptionTypeLabel, exceptionTypeOf, exceptionTypes, type FgException } from "../lib/exceptions";
import { DispositionDialog, type Disposition } from "./disposition-dialog";
import { ExceptionDetails } from "./exception-details";
import { LoadReturnDialog } from "./load-return-dialog";

const column = dataTableColumns<FgException>();
const everything = "all";
type Action = { kind: Disposition | "load" | "cancel" | "details"; record: FgException };

/** Every logged exception, and what can be done with its packs. */
export function ExceptionsTab({ search }: { search: string }) {
  const [params, setParams] = useSearchParams();
  const type = exceptionTypeOf(params.get("type"));
  const closed = params.get("status") === "closed";
  const [action, setAction] = useState<Action | null>(null);
  const [cancel] = useCancelExceptionMutation();
  const table = useServerTable({ pageSize: 30, resetKey: `${search}|${type ?? ""}|${closed}` });
  const query = useExceptionsQuery({ ...exceptionAudit, open: !closed, page: table.page, pageSize: table.pageSize, ...(type === null ? {} : { type }), ...(search.trim() ? { searchQuery: search.trim() } : {}) });
  const parsed = useMemo(() => query.data ? exceptionSchema.array().safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("code", { header: "Record", size: 135, cell: ({ row }) => <div><div className="font-medium">{row.original.code}</div><div>{exceptionTypeLabel(row.original.type)}</div><div className="text-xs text-muted-foreground">{formatDate(row.original.createdAt)}</div></div> }),
    column.accessor((row) => row.productName ?? "", { id: "product", header: "Product", size: 165, cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName ?? "–"}</div>
      <div className="break-words text-xs text-muted-foreground">Batch {row.original.batchNumber ?? "–"} · {row.original.packingStyle ?? "No packing style"}</div></div> }),
    column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", size: 130, cell: ({ row }) => <div className="min-w-0"><div className="break-words">{row.original.customerName ?? "Our store"}</div>
      {row.original.originalWaybill ? <div className="break-words text-xs text-muted-foreground">{row.original.originalWaybill}</div> : null}</div> }),
    column.accessor("packs", { header: "Quantity", size: 110, cell: ({ row }) => <PackQuantity packs={row.original.packs} perShipper={row.original.packsPerShipper} /> }),
    column.accessor((row) => row.reason ?? "", { id: "reason", header: "Reason", size: 120, cell: ({ row }) => <span className="line-clamp-2 break-words">{row.original.reason ?? "–"}</span> }),
    column.accessor("status", { header: "Status", size: 150, cell: ({ row }) => <Badge variant={row.original.status >= 4 ? "outline" : row.original.status === 2 ? "default" : "secondary"}>{exceptionStatuses[row.original.status] ?? "–"}</Badge> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => {
      const record = row.original; const can = dispositions(record); const choose = (kind: Action["kind"]) => () => setAction({ kind, record });
      return <TableMenu label={`Actions for ${record.code}`} items={[
        can.load && { id: "load", label: "Load for customer", icon: Truck, require: shippingKeys.load, onSelect: choose("load") },
        can.repackage && { id: "repackage", label: "Send for repackaging", icon: PackageOpen, require: exceptionKeys.repackage, onSelect: choose("repackage") },
        can.repackage && { id: "rework", label: "Authorise rework", icon: Wrench, require: exceptionKeys.rework, onSelect: choose("rework") },
        can.destroy && { id: "destroy", label: "Record destruction", icon: Flame, destructive: true, require: exceptionKeys.destroy, onSelect: choose("destroy") },
        can.cancel && { id: "cancel", label: "Cancel record", icon: Ban, destructive: true, require: exceptionKeys.cancel, onSelect: choose("cancel") },
        { id: "view", label: "View Details", icon: Eye, onSelect: choose("details") },
      ]} />;
    } }),
  ]), []);
  const set = (name: string, value: string | null) => setParams((current) => { const next = new URLSearchParams(current); if (value) next.set(name, value); else next.delete(name); return next; }, { replace: true });
  const close = () => setAction(null);
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-3">
      <div role="group" aria-label="Status" className="flex gap-1">{[{ value: false, label: "Open" }, { value: true, label: "Closed" }].map((item) =>
        <Button key={item.label} type="button" size="sm" variant={closed === item.value ? "default" : "outline"} aria-pressed={closed === item.value} onClick={() => set("status", item.value ? "closed" : null)}>{item.label}</Button>)}</div>
      <Select value={type === null ? everything : String(type)} onValueChange={(value) => set("type", value === everything ? null : value)}>
        <SelectTrigger aria-label="Exception type" className="w-52"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value={everything}>All types</SelectItem>{exceptionTypes.map((item) => <SelectItem key={item.value} value={String(item.value)}>{item.label}</SelectItem>)}</SelectContent></Select>
    </div>
    <ServerDataTable label="Returns and exceptions" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(record) => setAction({ kind: "details", record })}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned records the app could not read." : null}
      emptyTitle={search.trim() || type !== null ? "Nothing matches" : closed ? "Nothing is closed yet" : "No open returns or exceptions"} emptyDescription="Log a return, recall or rework to start a record." />
    {action?.kind === "details" ? <ExceptionDetails record={action.record} onClose={close} /> : null}
    {action?.kind === "repackage" || action?.kind === "rework" || action?.kind === "destroy" ? <DispositionDialog kind={action.kind} record={action.record} onClose={close} /> : null}
    {action?.kind === "load" && action.record.customerId ? <LoadReturnDialog customerId={action.record.customerId} customerName={action.record.customerName} onClose={close} /> : null}
    {action?.kind === "cancel" ? <ReasonDialog title={`Cancel ${action.record.code}?`} label="Reason" maxLength={500} confirmLabel="Cancel record" busyLabel="Cancelling…" require={exceptionKeys.cancel} onClose={close}
      description={action.record.customerId ? "Use this only for a record logged by mistake. The packs are counted as still with the customer." : "Use this only for a record logged by mistake. The packs go back to saleable stock."}
      onConfirm={async (reason) => { const result = await cancel({ ...exceptionAudit, id: action.record.id, domainEntitiesFinishedGoodsCancelExceptionRequest: { reason } }); return "error" in result ? apiErrorMessage(result.error) : null; }} /> : null}
  </div>;
}
