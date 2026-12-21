import { useMemo, useState } from "react";
import { Eye, Pencil, Plus, Printer, XCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { NoAccess } from "@/shared/auth/no-access";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { Tabs } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { useGetApiV1ProductionOrdersAllocateQuery } from "../api/dispatch-api";
import { useCancelPackingListMutation, useGetApiV1CustomersQuery, useGetApiV1DepartmentQuery } from "../api/packing-list-api";
import { allocationPath, audit } from "../lib/dispatch";
import { cancellable, editable, packingListKeys, packingListRowsSchema, type PackingListRow, type PackingListStatus } from "../lib/packing-lists";
import { PackingListDialog } from "./packing-list-dialog";
import { PrintPackingList } from "./print-packing-list";

const allDepartments = "all";
const statusVariant: Record<PackingListStatus, "default" | "secondary" | "outline" | "destructive"> = {
  Draft: "outline", Submitted: "secondary", Costed: "default", Loaded: "default", Dispatched: "default", Delivered: "default", Cancelled: "destructive" };
const column = dataTableColumns<PackingListRow>();

/** Packing Lists: a customer filter, department tabs with All first, and each list's lifecycle. */
export function PackingListsPage() {
  const { has } = useAccess();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const customerId = params.get("customer") ?? "";
  const department = params.get("department") ?? allDepartments;
  const allowed = has(packingListKeys.view);
  const search = usePageSearch("packing lists");
  const table = useServerTable({ pageSize: 30, resetKey: `${customerId}|${department}|${search}` });
  const customers = useGetApiV1CustomersQuery({ ...audit, pageSize: 1000 }, { skip: !allowed });
  const departments = useGetApiV1DepartmentQuery({ ...audit, type: 0, pageSize: 100 }, { skip: !allowed });
  const tabs = useMemo(() => [{ id: allDepartments, label: "All departments" },
    ...(departments.data?.data ?? []).flatMap((item) => item.id ? [{ id: item.id, label: item.name ?? "Unnamed department" }] : [])], [departments.data]);
  const query = useGetApiV1ProductionOrdersAllocateQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(customerId ? { customerId } : {}),
    ...(department === allDepartments ? {} : { departmentId: department }), ...(search.trim() ? { searchQuery: search } : {}) }, { skip: !allowed });
  const parsed = useMemo(() => query.data ? packingListRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PackingListRow | null>(null);
  const [printing, setPrinting] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<PackingListRow | null>(null);
  const [cancel] = useCancelPackingListMutation();
  const set = (key: string, value: string, empty: string) => setParams((current) => { const next = new URLSearchParams(current);
    if (value === empty) next.delete(key); else next.set(key, value); return next; }, { replace: true });
  const columns = useMemo(() => column.columns([
    column.accessor("code", { header: "PL Ref", size: 150, cell: ({ row }) => <span className="font-medium">{row.original.code}
      {row.original.requestCode ? <span className="block text-xs font-normal text-muted-foreground">{row.original.requestCode}</span> : null}</span> }),
    column.accessor("customer", { header: "Customer", cell: ({ row }) => <span className="break-words">{row.original.customer}</span> }),
    column.accessor((row) => row.date ?? "", { id: "date", header: "Date", size: 120, cell: ({ row }) => formatDate(row.original.date) ?? "–" }),
    column.accessor((row) => row.department ?? "", { id: "department", header: "Dept", size: 140, cell: ({ row }) => row.original.department ?? "–" }),
    column.accessor("totalPacks", { header: "Total Packs", size: 120, cell: ({ row }) => <span className="tabular-nums">{row.original.totalPacks.toLocaleString()}</span> }),
    column.accessor("state", { header: "Status", size: 120, cell: ({ row }) => <Badge variant={statusVariant[row.original.state]}>{row.original.state}</Badge> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.code}`} items={[
      { id: "print", label: "Print", icon: Printer, require: packingListKeys.view, onSelect: () => setPrinting(row.original.id) },
      { id: "view", label: "View Details", icon: Eye, to: allocationPath(row.original.id) },
      editable(row.original) && { id: "edit", label: "Edit", icon: Pencil, require: packingListKeys.edit, onSelect: () => setEditing(row.original) },
      cancellable(row.original) && { id: "cancel", label: "Cancel", icon: XCircle, destructive: true, require: packingListKeys.cancel, onSelect: () => setCancelling(row.original) },
    ]} /> }),
  ]), []);
  if (!allowed) return <NoAccess />;
  return <section className="page-fill">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="eyebrow">FG WAREHOUSE</p><h1 className="text-xl font-semibold">Packing Lists</h1>
        <p className="text-sm text-muted-foreground">Each customer's packing lists per department, from draft to delivery.</p></div>
      {has(packingListKeys.create) ? <Button size="sm" onClick={() => setCreating(true)}><Plus />New Customer Packing List</Button> : null}
    </div>
    <Select value={customerId || allDepartments} onValueChange={(value) => set("customer", value, allDepartments)}>
      <SelectTrigger aria-label="Customer" className="w-72"><SelectValue placeholder="All customers" /></SelectTrigger>
      <SelectContent><SelectItem value={allDepartments}>All customers</SelectItem>
        {(customers.data?.data ?? []).flatMap((item) => item.id ? [<SelectItem key={item.id} value={item.id}>{item.name ?? "Unnamed customer"}</SelectItem>] : [])}</SelectContent>
    </Select>
    <Tabs label="Department" tabs={tabs} active={department} onSelect={(id) => set("department", id, allDepartments)}>
      <ServerDataTable label="Packing lists" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows}
        onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
        onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(allocationPath(row.id))}
        error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned packing lists the app could not read." : null}
        emptyTitle={search.trim() ? "Nothing matches this search" : "No packing lists"} emptyDescription="Make one with New Customer Packing List." />
    </Tabs>
    {creating ? <PackingListDialog onClose={() => setCreating(false)} /> : null}
    {editing ? <PackingListDialog editing={editing} onClose={() => setEditing(null)} /> : null}
    {printing ? <PrintPackingList id={printing} onClose={() => setPrinting(null)} /> : null}
    {cancelling ? <ReasonDialog title={`Cancel ${cancelling.code}?`} label="Reason" confirmLabel="Cancel packing list" busyLabel="Cancelling…" require={packingListKeys.cancel}
      description={`The ${cancelling.totalPacks.toLocaleString()} packs it reserves go back to available stock.`}
      onClose={() => setCancelling(null)} onConfirm={async (reason) => {
        const result = await cancel({ ...audit, id: cancelling.id, domainEntitiesFinishedGoodsRecallEvidenceRequest: { evidence: reason } });
        return "error" in result ? apiErrorMessage(result.error) : null;
      }} /> : null}
  </section>;
}
