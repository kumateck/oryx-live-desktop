import { useMemo, useState } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch, usePageSearchInput } from "@/shared/search/page-search";
import { usePriceListLinesQuery } from "../api/price-list-api";
import { divisionLabel, editablePriceList, priceListAudit, priceListKeys, priceListLineSchema, type PriceListDetail, type PriceListLine,
  type PriceListScope } from "../lib/price-lists";
import { NonBetaDepartmentFilter } from "@/shared/departments/non-beta-department-filter";
import { priceIn } from "../lib/costing";
import { PriceListLineDialog } from "./price-list-line-dialog";

const column = dataTableColumns<PriceListLine>();
export function PriceListLines({ revision, readOnly, onChanged }: { revision: PriceListDetail; readOnly: boolean; onChanged: () => void }) {
  const search = usePageSearch("products and packing styles");
  const { draft, setDraft } = usePageSearchInput();
  // Division only narrows what is shown; the master holds every product's price.
  const [division, setDivision] = useState<PriceListScope>(null);
  const [chosen, setDepartment] = useState<string | undefined>();
  const department = division === 1 ? chosen : undefined;
  const table = useServerTable({ pageSize: 30, resetKey: `${revision.id}|${search}|${division ?? "all"}|${department ?? ""}` });
  const query = usePriceListLinesQuery({ ...priceListAudit, id: revision.id, page: table.page, pageSize: table.pageSize, searchQuery: search,
    ...(division === null ? {} : { division }), ...(department ? { departmentId: department } : {}) },
    { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? priceListLineSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  const { has } = useAccess();
  const editable = !readOnly && editablePriceList(revision) && has(priceListKeys.edit);
  const [editing, setEditing] = useState<PriceListLine | "new" | null>(null);
  const columns = useMemo(() => column.columns([
    // Name over code, as the document lays it out.
    column.accessor("productName", { header: "Product", cell: ({ row }) => <span className="flex flex-col"><span>{row.original.productName}</span>
      <span className="text-xs text-muted-foreground">{row.original.productCode ?? "No code"}</span></span> }),
    column.accessor("packingStyle", { header: "Packing style" }),
    column.accessor((row) => row.previousPrice ?? -1, { id: "previous", header: "Previous price", cell: ({ row }) => row.original.previousPrice === null ? "–" : priceIn(row.original.previousPrice, { symbol: row.original.previousCurrencySymbol }) }),
    column.accessor((row) => row.price ?? -1, { id: "price", header: "Current price", cell: ({ row }) => row.original.price === null ? "Not priced"
      : priceIn(row.original.price, { name: row.original.currencyName, symbol: row.original.currencySymbol }) }),
    ...(editable ? [column.display({ id: "actions", header: TableMenuHeader, size: 56, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.productName} / ${row.original.packingStyle}`}
      items={[{ id: "edit", label: "Change price", icon: Pencil, require: priceListKeys.edit, onSelect: () => setEditing(row.original) }]} /> })] : []),
  ]), [editable]);
  return <section className="min-w-0 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold">Product pack prices</h2>
      <div className="flex flex-wrap items-center gap-2">
        {revision.division === null ? <div role="group" aria-label="Show division" className="flex flex-wrap gap-1">
          {([null, 0, 1] as const).map((value) => <Button key={value ?? "all"} size="sm" variant={division === value ? "default" : "outline"}
            aria-pressed={division === value} onClick={() => setDivision(value)}>{value === null ? "All products" : divisionLabel(value)}</Button>)}
        </div> : null}
        <NonBetaDepartmentFilter division={division} value={department} onChange={setDepartment} />
        <div className="relative w-full sm:w-80">
          <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search product pack prices" placeholder="Search name, code or packing style"
            className="pl-8" value={draft} onChange={(event) => setDraft(event.target.value)} />
        </div>
        {editable ? <Button size="sm" variant="outline" onClick={() => setEditing("new")}><Plus />Add product pack</Button> : null}
      </div>
    </div>
    <ServerDataTable label="Product pack prices" columns={columns} rows={rows} getRowId={(row) => row.id} maxHeight="60vh"
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The revision's prices could not be read." : null}
      emptyTitle={search ? "No matching product pack prices" : "No product pack prices"} />
    {editing ? <PriceListLineDialog revision={revision} line={editing === "new" ? null : editing} onClose={() => setEditing(null)}
      onSaved={() => { onChanged(); void query.refetch(); }} /> : null}
  </section>;
}
