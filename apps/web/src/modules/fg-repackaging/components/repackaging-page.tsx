import { useMemo, useState } from "react";
import { Eye, PackageCheck, PackagePlus, Truck } from "lucide-react";
import { useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { batchTask } from "@/modules/activities/public";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { NonBetaDepartmentFilter, useNonBetaDepartment } from "@/shared/departments/non-beta-department-filter";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { useGetApiV1FinishedGoodsRepackagingQuery } from "../api/repackaging-api";
import { extraMaterialPath, isCustomerReturn, quantityText, repackagingAudit, repackagingKeys, repackagingSchema, repackagingState, sourceText, type Repackaging } from "../lib/repackaging";
import { FinishDialog } from "./finish-dialog";
import { RepackagingDetails } from "./repackaging-details";
import { ResendDialog } from "./resend-dialog";

const column = dataTableColumns<Repackaging>();
const divisions = [{ id: "beta", label: "Beta", value: 0 }, { id: "non-beta", label: "Non-Beta", value: 1 }] as const;
type Action = { kind: "resend" | "finish" | "details"; record: Repackaging };

/** Shippers waiting to be repackaged, or already sent again. A production user sees only their own department's. */
function RepackagingList({ division }: { division: 0 | 1 | null }) {
  const [params, setParams] = useSearchParams();
  const finished = params.get("status") === "sent";
  const [department, setDepartment] = useNonBetaDepartment(division);
  const [action, setAction] = useState<Action | null>(null);
  const search = usePageSearch("repackaging records");
  const table = useServerTable({ pageSize: 30, resetKey: `${search}|${finished}|${division ?? ""}|${department ?? ""}` });
  const query = useGetApiV1FinishedGoodsRepackagingQuery({ ...repackagingAudit, open: !finished, page: table.page, pageSize: table.pageSize, searchQuery: search,
    ...(division === null ? {} : { division }), ...(department ? { departmentId: department } : {}) });
  const parsed = useMemo(() => query.data ? repackagingSchema.array().safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("code", { header: "Record", size: 125, cell: ({ row }) => <div className="min-w-0"><div className="font-medium">{row.original.code}</div><div className="text-xs text-muted-foreground">{formatDate(row.original.createdAt)}</div></div> }),
    column.accessor((row) => row.departmentName ?? "", { id: "department", header: "Department", size: 95, cell: ({ row }) => row.original.departmentName ?? "–" }),
    column.accessor("productName", { header: "Product", size: 170, cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.productName}</div>
      <div className="break-words text-xs text-muted-foreground">Batch {row.original.batchNumber ?? "–"} · {row.original.packingStyle ?? "No packing style"}</div></div> }),
    column.display({ id: "source", header: "Came back from", size: 120, cell: ({ row }) => <span className="break-words">{sourceText(row.original)}</span> }),
    column.accessor("damagedQuantity", { header: "Damaged", size: 90, cell: ({ row }) => quantityText(row.original, row.original.damagedQuantity) }),
    column.accessor("noLabelQuantity", { header: "No label", size: 90, cell: ({ row }) => quantityText(row.original, row.original.noLabelQuantity) }),
    column.accessor("remainingQuantity", { header: "Left to do", size: 105, cell: ({ row }) => <div><Badge variant={row.original.remainingQuantity > 0 ? "secondary" : "default"}>{repackagingState(row.original)}</Badge>
      {row.original.remainingQuantity > 0 ? <div className="mt-0.5 text-xs">{quantityText(row.original, row.original.remainingQuantity)}</div> : null}</div> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.code}`} items={[
      row.original.remainingQuantity > 0 && isCustomerReturn(row.original) && { id: "finish", label: row.original.rework ? "Finish rework" : "Finish repackaging", icon: PackageCheck, require: batchTask(repackagingKeys.finish), onSelect: () => setAction({ kind: "finish", record: row.original }) },
      row.original.remainingQuantity > 0 && !isCustomerReturn(row.original) && { id: "resend", label: "Resend FGTN", icon: Truck, require: batchTask(repackagingKeys.resend), onSelect: () => setAction({ kind: "resend", record: row.original }) },
      row.original.remainingQuantity > 0 && row.original.productionActivityId !== null && { id: "material", label: "Request extra material", icon: PackagePlus,
        require: { kind: "all", permissions: ["CanViewPlannedProducts", repackagingKeys.extraMaterial], departmentType: 0 }, to: extraMaterialPath(row.original.productionActivityId, row.original.id) },
      { id: "view", label: "View Details", icon: Eye, onSelect: () => setAction({ kind: "details", record: row.original }) },
    ]} /> }),
  ]), []);
  const status = (next: boolean) => setParams((current) => { const updated = new URLSearchParams(current); if (next) updated.set("status", "sent"); else updated.delete("status"); return updated; }, { replace: true });
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-3">
      <div role="group" aria-label="Status" className="flex gap-1">{[{ value: false, label: "To repackage" }, { value: true, label: "Finished" }].map((item) =>
        <Button key={item.label} type="button" size="sm" variant={finished === item.value ? "default" : "outline"} aria-pressed={finished === item.value} onClick={() => status(item.value)}>{item.label}</Button>)}</div>
      <NonBetaDepartmentFilter division={division} value={department} onChange={setDepartment} />
    </div>
    <ServerDataTable label="Repackaging records" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(record) => setAction({ kind: "details", record })}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned repackaging records the app could not read." : null}
      emptyTitle={search.trim() ? "No records match this search" : finished ? "Nothing is finished yet" : "Nothing to repackage"}
      emptyDescription={search.trim() ? "Search by record, product, batch or transfer note." : "Shippers appear here when the finished goods store sends them back damaged, without a label, or returned by a customer."} />
    {action?.kind === "resend" ? <ResendDialog record={action.record} onClose={() => setAction(null)} /> : null}
    {action?.kind === "finish" ? <FinishDialog record={action.record} onClose={() => setAction(null)} /> : null}
    {action?.kind === "details" ? <RepackagingDetails record={action.record} onClose={() => setAction(null)} /> : null}
  </div>;
}

/** Repackaging: damaged, unlabelled and returned goods that went back to the department that made them. */
export function RepackagingPage() {
  const { context } = useAccess();
  const production = context.state === "authenticated" && context.departmentType === 0;
  const [active, select] = useTabParam(divisions, "beta", "division");
  const division = divisions.find((item) => item.id === active) ?? divisions[0];
  return <section className="page-fill">
    <div><p className="eyebrow">{production ? "PRODUCTION" : "FG WAREHOUSE"}</p><h1 className="text-xl font-semibold">Repackaging</h1>
      <p className="text-sm text-muted-foreground">{production ? "Shippers the finished goods store sent back to your department. Repackage them, then send them again, or finish those that go back to a customer."
        : "Damaged, unlabelled and returned goods with the department that made them, until it has finished them."}</p></div>
    {production ? <RepackagingList division={null} />
      : <Tabs label="Division" tabs={divisions} active={active} onSelect={select}><RepackagingList key={division.id} division={division.value} /></Tabs>}
  </section>;
}
