import { useMemo, useState } from "react";
import { FilePlus2, GitBranchPlus, Trash2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { usePriceListsQuery } from "../api/price-list-api";
import { priceListAudit, priceListDetailPath, priceListKeys, priceListSummarySchema, priceListTone, scopeFromParam,
  type PriceListSummary } from "../lib/price-lists";
import { CostingTabs } from "./costing-tabs";
import { PriceListDeleteDialog } from "./price-list-delete-dialog";
import { PriceListHeaderDialog } from "./price-list-header-dialog";
import { PriceListScopes } from "./price-list-scopes";

const column = dataTableColumns<PriceListSummary>();
// Columns in the order of the Final Finished Goods Processes document (D9); who and when are stacked in one cell.
const stacked = (name: string | null, at: string | null, none: string) => <span className="flex flex-col">
  <span>{name ?? (at ? "Unknown" : none)}</span><span className="text-xs text-muted-foreground">{formatDate(at) ?? ""}</span></span>;
const summaryColumns = column.columns([
  column.accessor("documentNumber", { header: "Document No." }),
  column.accessor("effectiveFrom", { header: "Effective from", cell: ({ row }) => formatDate(row.original.effectiveFrom) ?? "–" }),
  column.accessor((row) => row.preparedBy ?? "", { id: "prepared", header: "Prepared by & date",
    cell: ({ row }) => stacked(row.original.preparedBy, row.original.createdAt, "–") }),
  column.accessor((row) => row.approvedByName ?? "", { id: "approved", header: "Approved by & date",
    cell: ({ row }) => stacked(row.original.approvedByName, row.original.approvedAt, "Not approved") }),
  column.accessor("lineCount", { header: "Product pack price lines", size: 120 }),
  column.accessor("revisionNumber", { header: "Revision Number", size: 130, cell: ({ row }) => `Rev. ${row.original.revisionNumber}` }),
  column.accessor((row) => row.supersedesRevision ?? -1, { id: "supersedes", header: "Supersedes", size: 110, cell: ({ row }) => row.original.supersedesRevision ?? "–" }),
  column.accessor("stage", { header: "Status", cell: ({ row }) => <Badge variant={priceListTone(row.original.stage)}>{row.original.stage}</Badge> }),
]);

/** The one Price List Master by default; the earlier Beta and Non-Beta lists are read-only history. */
export function PriceListRevisionsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const division = scopeFromParam(params.get("division"));
  const master = division === null;
  const search = usePageSearch("price-list revisions");
  const table = useServerTable({ pageSize: 20, resetKey: `${division ?? "master"}|${search}` });
  const query = usePriceListsQuery({ ...priceListAudit, ...(division === null ? {} : { division }), page: table.page, pageSize: table.pageSize, searchQuery: search },
    { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? priceListSummarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  const { has } = useAccess();
  const [preparing, setPreparing] = useState(false);
  const [deleting, setDeleting] = useState<PriceListSummary | null>(null);
  const canDelete = has(priceListKeys.delete);
  const columns = useMemo(() => canDelete ? column.columns([
    ...summaryColumns,
    column.display({
      id: "actions", header: TableMenuHeader, size: 56, enableHiding: false,
      cell: ({ row }) => <TableMenu label={`Actions for revision ${row.original.revisionNumber}`} items={[
        { id: "delete", label: "Delete revision", icon: Trash2, destructive: true,
          require: priceListKeys.delete, onSelect: () => setDeleting(row.original) },
      ]} />,
    }),
  ]) : summaryColumns, [canDelete]);
  const sourceResult = priceListSummarySchema.safeParse(query.currentData?.latestApproved);
  const source = sourceResult.success ? sourceResult.data : null;
  const open = query.currentData?.openRevisionId;
  const openDivision = master ? query.currentData?.openDivisionRevisionId : null;
  const canPrepare = master && !open && !openDivision && query.isSuccess && has(source ? priceListKeys.revise : priceListKeys.create);
  return <section className="page-fill">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-xl font-semibold">{master ? "Price List Master" : "Earlier division price list"}</h1>
        <p className="text-sm text-muted-foreground">{master
          ? "One approved price per product packing style for every department. A revision takes effect only after approval and its effective date."
          : "Kept as pricing history for the dates it applied. New prices are prepared in the Price List Master."}</p></div>
      {canPrepare ? <Button size="sm" onClick={() => setPreparing(true)}>{source ? <GitBranchPlus /> : <FilePlus2 />}{source ? "New revision" : "Prepare Price List Master"}</Button> : null}
    </header>
    <CostingTabs />
    <PriceListScopes division={division} history={query.currentData?.hasDivisionHistory === true || !master} />
    {open ? <p className="text-sm text-muted-foreground">A revision or correction is in progress.{" "}
      <Link className="text-primary underline underline-offset-2" to={priceListDetailPath(open)}>Open work in progress</Link>
    </p> : null}
    {openDivision ? <p className="text-sm text-muted-foreground">An earlier division revision is still open. Finish, reject or delete it before
      preparing the Price List Master.{" "}<Link className="text-primary underline underline-offset-2" to={priceListDetailPath(openDivision)}>Open it</Link></p> : null}
    {master && !source && query.currentData?.hasDivisionHistory ? <p className="text-sm text-muted-foreground">The first master revision starts
      from the latest approved Beta-lactam and Non-beta-lactam prices and adds every other packing style unpriced. Those lists keep pricing until it takes effect.</p> : null}
    <ServerDataTable label="Price-list revisions" columns={columns} rows={rows} getRowId={(row) => row.id}
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      onRowOpen={(row) => void navigate(priceListDetailPath(row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The price-list revisions could not be read." : null}
      emptyTitle={master ? "No Price List Master revisions yet" : "No revisions in this earlier list"}
      emptyDescription={master ? "Prepare the first revision. Existing prices remain in use until an approved revision takes effect." : undefined} />
    {preparing ? <PriceListHeaderDialog division={null} source={source} nextRevisionNumber={query.currentData?.nextRevisionNumber ?? 0} onClose={() => setPreparing(false)} /> : null}
    {deleting ? <PriceListDeleteDialog revision={deleting} onClose={() => setDeleting(null)} /> : null}
  </section>;
}
