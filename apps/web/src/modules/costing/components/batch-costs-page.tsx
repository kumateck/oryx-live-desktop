import { useMemo } from "react";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { useMaterialBatchCostsQuery } from "../api/landed-cost-api";
import { costingAudit } from "../lib/costing";
import { batchCostSchema, unitDollars, type BatchCost } from "../lib/landed-costs";
import { CostingTabs } from "./costing-tabs";

const column = dataTableColumns<BatchCost>();
const perUnit = (amount: number | null, unit: string | null) => amount === null ? "–" : `${unitDollars(amount)}${unit ? ` / ${unit}` : ""}`;
const columns = column.columns([
  column.accessor((row) => row.batchNumber ?? "", { id: "batch", header: "Batch number", size: 125 }),
  column.accessor((row) => row.materialName ?? "", { id: "material", header: "Material", size: 185, cell: ({ row }) => <span className="break-words">{row.original.materialName}
    <span className="block text-xs text-muted-foreground">{row.original.materialCode}</span></span> }),
  column.accessor("dateReceived", { header: "Received", size: 105, cell: ({ row }) => formatDate(row.original.dateReceived) }),
  column.accessor((row) => row.invoiceCode ?? "", { id: "invoice", header: "Supplier invoice", size: 140, cell: ({ row }) => row.original.invoiceCode ?? "–" }),
  column.accessor((row) => row.invoicePriceUsd ?? -1, { id: "price", header: "Invoice price", size: 115, cell: ({ row }) => perUnit(row.original.invoicePriceUsd, row.original.unit) }),
  // A batch without a landed cost says so with the reason. It is never shown as zero.
  column.accessor((row) => row.unitCostUsd ?? -1, { id: "cost", header: "Unit cost", size: 180, cell: ({ row }) => row.original.unitCostUsd === null
    ? <span>Not costed<span className="block text-xs text-muted-foreground">{row.original.notCosted}</span></span>
    : <span className="font-semibold">{perUnit(row.original.unitCostUsd, row.original.unit)}</span> }),
]);

/** What one unit of a material batch cost, found by batch number. */
export function BatchCostsPage() {
  const search = usePageSearch("batch numbers or materials");
  const table = useServerTable({ pageSize: 20, resetKey: search });
  const query = useMaterialBatchCostsQuery({ ...costingAudit, page: table.page, pageSize: table.pageSize, searchQuery: search }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? batchCostSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  return <section className="page-fill">
    <header><h1 className="text-xl font-semibold">Batch costs</h1>
      <p className="text-sm text-muted-foreground">The landed cost of each raw and packaging material batch, in US dollars. Search by batch number or material.</p></header>
    <CostingTabs />
    <ServerDataTable label="Batch costs" columns={columns} rows={rows} getRowId={(row) => row.materialBatchId}
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The batch costs could not be read." : null} emptyTitle="No batches found" />
  </section>;
}
