import { useMemo, useState } from "react";
import { Calculator, Settings2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { useLandedCostsQuery, usePendingLandedCostsQuery } from "../api/landed-cost-api";
import { costingAudit } from "../lib/costing";
import { costSummarySchema, dollars, landedCostKeys, landedCostPath, modeLabel, pendingCostSchema, type CostSummary, type PendingCost } from "../lib/landed-costs";
import { CostingTabs } from "./costing-tabs";
import { FreeZonesRateDialog } from "./free-zones-rate-dialog";
import { PostLandedCostDialog } from "./post-landed-cost-dialog";

const waiting = dataTableColumns<PendingCost>();
const costed = dataTableColumns<CostSummary>();
const costedColumns = costed.columns([
  costed.accessor((row) => row.invoiceCode ?? "", { id: "invoice", header: "Supplier invoice", size: 125 }),
  costed.accessor((row) => row.supplierName ?? "", { id: "supplier", header: "Supplier", size: 140 }),
  costed.accessor((row) => modeLabel(row.mode), { id: "mode", header: "Received by", size: 95 }),
  costed.accessor("clearedAt", { header: "Cleared or arrived", size: 120, cell: ({ row }) => formatDate(row.original.clearedAt) }),
  costed.accessor("fobUsd", { header: "Invoice value", size: 105, cell: ({ row }) => dollars(row.original.fobUsd) }),
  costed.accessor("otherChargesUsd", { header: "Other charges", size: 110, cell: ({ row }) => dollars(row.original.otherChargesUsd) }),
  costed.accessor("costedAt", { header: "Costed", size: 105, cell: ({ row }) => formatDate(row.original.costedAt) }),
  costed.accessor("pendingCharges", { header: "Top-up", size: 95, cell: ({ row }) => row.original.pendingCharges ? <Badge variant="secondary">{row.original.pendingCharges} to share</Badge> : "–" }),
]);

function WaitingInvoices({ onCost }: { onCost: (invoice: PendingCost) => void }) {
  const search = usePageSearch("invoices to cost");
  const table = useServerTable({ pageSize: 20, resetKey: search });
  const query = usePendingLandedCostsQuery({ ...costingAudit, page: table.page, pageSize: table.pageSize, searchQuery: search }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? pendingCostSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => waiting.columns([
    waiting.accessor((row) => row.invoiceCode ?? "", { id: "invoice", header: "Supplier invoice" }),
    waiting.accessor((row) => row.supplierName ?? "", { id: "supplier", header: "Supplier" }),
    waiting.accessor((row) => row.local ? "Local" : "Import", { id: "source", header: "Source", size: 95 }),
    waiting.accessor("materials", { header: "Materials", size: 110 }),
    waiting.accessor("clearedAt", { header: "Cleared or arrived", size: 150, cell: ({ row }) => formatDate(row.original.clearedAt) }),
    waiting.display({ id: "actions", header: TableMenuHeader, size: 56, enableHiding: false, cell: ({ row }) => <TableMenu label={`Actions for invoice ${row.original.invoiceCode ?? ""}`}
      items={[{ id: "cost", label: "Cost invoice", icon: Calculator, require: landedCostKeys.post, onSelect: () => onCost(row.original) }]} /> }),
  ]), [onCost]);
  return <ServerDataTable label="Invoices to cost" columns={columns} rows={rows} getRowId={(row) => row.shipmentInvoiceId}
    page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The invoices to cost could not be read." : null}
    emptyTitle="No invoices to cost" emptyDescription="An import appears here once its shipment is cleared and its billing sheet is approved. A local invoice appears once its goods have arrived." />;
}

function CostedInvoices() {
  const navigate = useNavigate();
  const search = usePageSearch("costed invoices");
  const table = useServerTable({ pageSize: 20, resetKey: search });
  const query = useLandedCostsQuery({ ...costingAudit, page: table.page, pageSize: table.pageSize, searchQuery: search }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? costSummarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  return <ServerDataTable label="Costed invoices" columns={costedColumns} rows={rows} getRowId={(row) => row.id}
    page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(landedCostPath(row.id))}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The costed invoices could not be read." : null}
    emptyTitle="No invoices costed yet" />;
}

/** Supplier invoices waiting for a landed cost, and the ones already costed. */
export function LandedCostsPage() {
  const [params, setParams] = useSearchParams();
  const done = params.get("view") === "costed";
  const [costing, setCosting] = useState<PendingCost | null>(null);
  const [settingFee, setSettingFee] = useState(false);
  const show = (view: "waiting" | "costed") => setParams(view === "costed" ? { view } : {}, { replace: true });
  return <section className="page-fill">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-xl font-semibold">Landed costs</h1>
        <p className="text-sm text-muted-foreground">What each material cost once it reached the factory, in US dollars.</p></div>
      <PermissionGuard require={landedCostKeys.setRate}><Button size="sm" variant="outline" onClick={() => setSettingFee(true)}><Settings2 />Free zones fee</Button></PermissionGuard>
    </header>
    <CostingTabs />
    <div role="group" aria-label="Invoices" className="flex flex-wrap gap-1">
      <Button size="sm" variant={done ? "outline" : "default"} aria-pressed={!done} onClick={() => show("waiting")}>To cost</Button>
      <Button size="sm" variant={done ? "default" : "outline"} aria-pressed={done} onClick={() => show("costed")}>Costed</Button>
    </div>
    {done ? <CostedInvoices /> : <WaitingInvoices onCost={setCosting} />}
    {costing ? <PostLandedCostDialog invoice={costing} onClose={() => setCosting(null)} /> : null}
    {settingFee ? <FreeZonesRateDialog onClose={() => setSettingFee(false)} /> : null}
  </section>;
}
