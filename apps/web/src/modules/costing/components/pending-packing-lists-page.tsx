import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { usePendingCustomersQuery, usePendingPackingListsQuery } from "../api/commercial-transaction-api";
import { commercialAudit, commercialKeys, pendingCustomerSchema, pendingListSchema, type PendingList } from "../lib/commercial-transactions";
import { CostingTabs } from "./costing-tabs";
import { CostListDialog } from "./cost-list-dialog";
import { packs, ProductsAndBatches } from "./commercial-cells";

const column = dataTableColumns<PendingList>();
const columns = column.columns([
  column.accessor((row) => row.reference ?? "", { id: "reference", header: "PL Ref", size: 150,
    cell: ({ row }) => <span className="font-medium">{row.original.reference}<span className="block text-xs font-normal text-muted-foreground">{formatDate(row.original.createdAt)}</span></span> }),
  column.accessor((row) => row.departments.join(", "), { id: "department", header: "Department", size: 140 }),
  column.display({ id: "products", header: "Products and batches", cell: ({ row }) => <ProductsAndBatches lines={row.original.lines} /> }),
  column.accessor("totalPacks", { header: "Total packs", size: 120, cell: ({ row }) => packs(row.original.totalPacks) }),
]);

/** Costing tab 1: choose a customer, then the packing lists to consolidate and price into one commercial transaction. */
export function PendingPackingListsPage() {
  const [params, setParams] = useSearchParams();
  const customerId = params.get("customer");
  const search = usePageSearch("pending packing lists");
  const table = useServerTable({ pageSize: 20, resetKey: `${customerId ?? ""}|${search}` });
  const customers = usePendingCustomersQuery({ ...commercialAudit }, { refetchOnMountOrArgChange: true });
  const customerRows = useMemo(() => pendingCustomerSchema.array().safeParse(customers.currentData ?? []), [customers.currentData]);
  const query = usePendingPackingListsQuery({ ...commercialAudit, ...(customerId ? { customerId } : {}), page: table.page, pageSize: table.pageSize, searchQuery: search },
    { skip: !customerId, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? pendingListSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [costing, setCosting] = useState(false);
  const { has } = useAccess();
  const chosen = rows.filter((row) => selected.has(row.id));
  const selectedIds = useMemo(() => [...selected], [selected]);
  const choose = (value: string) => { setSelected(new Set()); setParams((current) => { const next = new URLSearchParams(current); next.set("customer", value); return next; }, { replace: true }); };
  return <section className="page-fill">
    <header><h1 className="text-xl font-semibold">Costing</h1>
      <p className="text-sm text-muted-foreground">Packing lists submitted to Costing. Choose a customer, select their lists and consolidate them into one priced commercial transaction.</p></header>
    <CostingTabs />
    <div className="flex flex-wrap items-center gap-2">
      <Select value={customerId ?? ""} onValueChange={choose}>
        <SelectTrigger aria-label="Customer" className="w-72"><SelectValue placeholder={customers.isLoading ? "Loading customers…" : "Choose a customer"} /></SelectTrigger>
        <SelectContent>{(customerRows.success ? customerRows.data : []).map((customer) => <SelectItem key={customer.customerId} value={customer.customerId}>
          {customer.customerName} ({customer.packingLists})</SelectItem>)}</SelectContent>
      </Select>
      {customers.isSuccess && customerRows.success && customerRows.data.length === 0 ? <p className="text-sm text-muted-foreground">No packing lists are waiting for Costing.</p> : null}
    </div>
    {selected.size > 0 ? <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
      <p>{selected.size} packing list{selected.size === 1 ? "" : "s"} selected · {packs(chosen.reduce((sum, row) => sum + row.totalPacks, 0))}.
        Open the cost list to check the prices, add a note and consolidate.</p>
      <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setCosting(true)}><Calculator />Cost list</Button>
        {has(commercialKeys.create) ? <Button size="sm" onClick={() => setCosting(true)}>Consolidate &amp; price</Button> : null}</div>
    </div> : null}
    {customerId ? <ServerDataTable label="Pending packing lists" columns={columns} rows={rows} getRowId={(row) => row.id}
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      selection={{ selected, onChange: setSelected }}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The pending packing lists could not be read." : null}
      emptyTitle="No pending packing lists for this customer" /> : <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">Choose a customer to load their packing lists.</p>}
    {costing ? <CostListDialog packingListIds={selectedIds} onClose={() => setCosting(false)} onDone={() => setSelected(new Set())} /> : null}
  </section>;
}
