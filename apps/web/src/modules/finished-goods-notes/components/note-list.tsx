import { useMemo, useState } from "react";
import { Check, Eye, Pencil, Printer, Undo2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { NonBetaDepartmentFilter, useNonBetaDepartment } from "@/shared/departments/non-beta-department-filter";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { audit, divisions, notePath, notePermissions, noteRowsSchema, useGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery, type DivisionId, type TransferNote } from "../notes";
import type { ReceiptMode } from "../lib/receipt";
import { MadeAndExpires, PackLines, PackSize, SetAside } from "./note-columns";
import { NotePrint } from "./note-print";
import { ReceiptDialog } from "./receipt-dialog";
import { ReturnNoteDialog } from "./return-note-dialog";

type Action = { note: TransferNote; kind: ReceiptMode | "print" | "return" };
const column = dataTableColumns<TransferNote>();

const statuses = [{ id: "pending", label: "Pending" }, { id: "approved", label: "Approved" }, { id: "returned", label: "Returned" }] as const;

/** One division's transfers: Pending are the new FGTNs, Approved the received ones, Returned those sent back to the department. */
function DivisionNotes({ division }: { division: (typeof divisions)[number] }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const status = statuses.find((item) => item.id === params.get("status"))?.id ?? "pending";
  const [department, setDepartment] = useNonBetaDepartment(division.value);
  const [action, setAction] = useState<Action | null>(null);
  const search = usePageSearch("transfer notes");
  const table = useServerTable({ pageSize: 50, resetKey: `${search}|${status}|${division.id}|${department ?? ""}` });
  const query = useGetApiV1ProductionScheduleFinishedGoodsTransferNoteQuery({ ...audit, page: table.page, pageSize: table.pageSize, searchQuery: search, onlyApproved: status === "approved", returned: status === "returned", division: division.value, ...(department ? { productDepartmentId: department } : {}) });
  const parsed = useMemo(() => query.data ? noteRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.department ?? "", { id: "department", header: "Department", size: 105, cell: ({ row }) => row.original.department ?? "–" }),
    column.accessor("productName", { header: "Product", size: 180, cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName}</div>
      <div className="break-words text-xs text-muted-foreground">{row.original.productCode ?? "No code"} · <span className="whitespace-nowrap">Batch {row.original.batchNumber ?? "–"}</span></div></div> }),
    column.display({ id: "dates", header: "Mfg & Exp Date", size: 100, cell: ({ row }) => <MadeAndExpires note={row.original} /> }),
    column.accessor((row) => row.packing ?? "", { id: "packing", header: "Pack Size", size: 120, cell: ({ row }) => <PackSize packing={row.original.packing} perShipper={row.original.perShipper} /> }),
    column.accessor("total", { header: "Transferred", size: 100, cell: ({ row }) => <PackLines value={row.original.total} note={row.original} /> }),
    column.accessor("received", { header: "Received", size: 100, cell: ({ row }) => row.original.approved ? <PackLines value={row.original.received} note={row.original} />
      : row.original.returned ? <Badge variant="destructive">Returned</Badge> : row.original.refused ? <Badge variant="destructive">Rejected</Badge> : <span className="text-muted-foreground">Pending</span> }),
    column.display({ id: "aside", header: "Dmg / No Label", size: 85, cell: ({ row }) => <SetAside note={row.original} /> }),
    column.accessor((row) => row.receivedBy ?? "", { id: "receivedBy", header: "Rec. By", size: 95, cell: ({ row }) => row.original.receivedBy ?? "–" }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for batch ${row.original.batchNumber ?? "without a batch number"}`} items={[
      !row.original.approved && !row.original.refused && !row.original.returned && { id: "approve", label: "Approve", icon: Check, require: notePermissions.approve, onSelect: () => setAction({ note: row.original, kind: "approve" }) },
      !row.original.approved && !row.original.returned && { id: "return", label: "Return to department", icon: Undo2, destructive: true, require: notePermissions.return, onSelect: () => setAction({ note: row.original, kind: "return" }) },
      row.original.approved && { id: "adjust", label: "Adjust", icon: Pencil, require: notePermissions.adjust, onSelect: () => setAction({ note: row.original, kind: "adjust" }) },
      { id: "print", label: "Print", icon: Printer, onSelect: () => setAction({ note: row.original, kind: "print" }) },
      { id: "view", label: "View Details", icon: Eye, to: notePath(row.original.id) },
    ]} /> }),
  ]), []);
  const choose = (next: string) => setParams((current) => { const updated = new URLSearchParams(current); if (next === "pending") updated.delete("status"); else updated.set("status", next); return updated; }, { replace: true });
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-3">
      <div role="group" aria-label="Status" className="flex gap-1">{statuses.map((item) =>
        <Button key={item.id} type="button" size="sm" variant={status === item.id ? "default" : "outline"} aria-pressed={status === item.id} onClick={() => choose(item.id)}>{item.label}</Button>)}</div>
      <NonBetaDepartmentFilter division={division.value} value={department} onChange={setDepartment} />
    </div>
    <ServerDataTable label={`${division.label} finished goods transfer notes`} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(notePath(row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned transfer notes the app could not read." : null}
      emptyTitle={search.trim() ? "No transfer notes match this search" : `No ${status} transfers`} emptyDescription={search.trim() ? "Search by product or batch." : status === "returned" ? "A transfer sent by mistake appears here once the store returns it." : "A transfer note is raised when production sends packed product to the store."} />
    {action?.kind === "print" ? <NotePrint note={action.note} onClose={() => setAction(null)} />
      : action?.kind === "return" ? <ReturnNoteDialog note={action.note} onClose={() => setAction(null)} />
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
