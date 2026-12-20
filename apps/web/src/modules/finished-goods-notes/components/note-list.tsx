import { useMemo, useState } from "react";
import { Check, Eye, Pencil, Printer } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { audit, divisions, notePath, notePermissions, noteRowsSchema, useGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery, type DivisionId, type TransferNote } from "../notes";
import type { ReceiptMode } from "../lib/receipt";
import { MadeAndExpires, Packs, SetAside } from "./note-columns";
import { NotePrint } from "./note-print";
import { ReceiptDialog } from "./receipt-dialog";

type Action = { note: TransferNote; kind: ReceiptMode | "print" };
const column = dataTableColumns<TransferNote>();

/** One division's transfers: Pending are the new FGTNs, Approved are the received ones. */
function DivisionNotes({ division }: { division: (typeof divisions)[number] }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const approved = params.get("status") === "approved";
  const [action, setAction] = useState<Action | null>(null);
  const search = usePageSearch("transfer notes");
  const table = useServerTable({ pageSize: 50, resetKey: `${search}|${approved}|${division.id}` });
  const query = useGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery({ ...audit, page: table.page, pageSize: table.pageSize, searchQuery: search, onlyApproved: approved, division: division.value });
  const parsed = useMemo(() => query.data ? noteRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.department ?? "", { id: "department", header: "Department", size: 140, cell: ({ row }) => row.original.department ?? "–" }),
    column.accessor("productName", { header: "Product", cell: ({ row }) => <span className="break-words font-medium">{row.original.productName}</span> }),
    column.accessor((row) => row.batchNumber ?? "", { id: "batch", header: "Batch Number", size: 130, cell: ({ row }) => row.original.batchNumber ?? "–" }),
    column.display({ id: "dates", header: "Mfg & Exp Date", size: 130, cell: ({ row }) => <MadeAndExpires note={row.original} /> }),
    column.accessor((row) => row.packing ?? "", { id: "packing", header: "Packing Style", size: 150, cell: ({ row }) => row.original.packing ?? "–" }),
    column.accessor("perShipper", { header: "Pack per Shipper", size: 110, cell: ({ row }) => row.original.perShipper ? row.original.perShipper.toLocaleString() : "–" }),
    column.accessor("total", { header: "Total Packs Transferred", size: 170, cell: ({ row }) => <Packs value={row.original.total} note={row.original} /> }),
    column.accessor("received", { header: "Total Packs Received", size: 170, cell: ({ row }) => row.original.approved ? <Packs value={row.original.received} note={row.original} />
      : row.original.refused ? <Badge variant="destructive">Rejected</Badge> : <span className="text-muted-foreground">Pending</span> }),
    column.display({ id: "aside", header: "Quarantine / Damaged / Rejected", size: 150, cell: ({ row }) => <SetAside note={row.original} /> }),
    column.accessor((row) => row.receivedBy ?? "", { id: "receivedBy", header: "Receiving Supervisor", size: 150, cell: ({ row }) => row.original.receivedBy ?? "–" }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for batch ${row.original.batchNumber ?? "without a batch number"}`} items={[
      !row.original.approved && !row.original.refused && { id: "approve", label: "Approve", icon: Check, require: notePermissions.approve, onSelect: () => setAction({ note: row.original, kind: "approve" }) },
      row.original.approved && { id: "adjust", label: "Adjust", icon: Pencil, require: notePermissions.adjust, onSelect: () => setAction({ note: row.original, kind: "adjust" }) },
      { id: "print", label: "Print", icon: Printer, onSelect: () => setAction({ note: row.original, kind: "print" }) },
      { id: "view", label: "View Details", icon: Eye, to: notePath(row.original.id) },
    ]} /> }),
  ]), []);
  const status = (next: boolean) => setParams((current) => { const updated = new URLSearchParams(current); if (next) updated.set("status", "approved"); else updated.delete("status"); return updated; }, { replace: true });
  return <div className="space-y-3">
    <div role="group" aria-label="Status" className="flex gap-1">{[{ value: false, label: "Pending" }, { value: true, label: "Approved" }].map((item) =>
      <Button key={item.label} type="button" size="sm" variant={approved === item.value ? "default" : "outline"} aria-pressed={approved === item.value} onClick={() => status(item.value)}>{item.label}</Button>)}</div>
    <ServerDataTable label={`${division.label} finished goods transfer notes`} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(notePath(row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned transfer notes the app could not read." : null}
      emptyTitle={search.trim() ? "No transfer notes match this search" : approved ? "No approved transfers" : "No pending transfers"} emptyDescription={search.trim() ? "Search by product or batch." : "A transfer note is raised when production sends packed product to the store."} />
    {action?.kind === "print" ? <NotePrint note={action.note} onClose={() => setAction(null)} />
      : action ? <ReceiptDialog key={`${action.kind}-${action.note.id}`} note={action.note} mode={action.kind} onClose={() => setAction(null)} /> : null}
  </div>;
}

/** Finished goods transfer notes, by division. */
export function NoteListPage() {
  const [active, select] = useTabParam<DivisionId>(divisions, "beta", "division");
  const division = divisions.find((item) => item.id === active) ?? divisions[0];
  return <section className="page-fill">
    <div><p className="eyebrow">FG WAREHOUSE</p><h1 className="text-xl font-semibold">Finished Goods Transfer Notes</h1></div>
    <Tabs label="Division" tabs={divisions} active={active} onSelect={select}><DivisionNotes key={division.id} division={division} /></Tabs>
  </section>;
}
