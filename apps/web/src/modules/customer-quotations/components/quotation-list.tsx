import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenuHeader } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { usePageSearch } from "@/shared/search/page-search";
import { useQuotationsQuery } from "../api/quotation-api";
import { audit, quotationPath, quotationPermissions } from "../lib/quotations";
import { quotationRowsSchema, type QuotationRow } from "../schemas/quotation-schema";
import { QuotationDialogs, type QuotationDialog } from "./quotation-dialogs";
import { QuotationMenu } from "./quotation-menu";
import { QuotationStatusBadge } from "./quotation-status";

const column = dataTableColumns<QuotationRow>();

/**
 * Customer Quotations & Orders. CRM → Customer Orders lists every customer's; Customer Management's Quotations tab passes
 * the customer. Create opens the given address.
 */
export function QuotationList({ customerId, createTo, searchLabel }: { customerId?: string; createTo: string; searchLabel: string }) {
  const { has } = useAccess();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<QuotationDialog>(null);
  const [busy, setBusy] = useState(false);
  const search = usePageSearch(searchLabel, busy);
  const table = useServerTable({ pageSize: 50, resetKey: search });
  const query = useQuotationsQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(customerId ? { customerId } : {}), ...(search.trim() ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.data ? quotationRowsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.code ?? "", { id: "code", header: "Quotation Number", size: 160, cell: ({ row }) => <span className="font-medium">{row.original.code ?? "–"}</span> }),
    ...(customerId ? [] : [column.accessor((row) => row.customerName ?? "", { id: "customer", header: "Customer", cell: ({ row }) => <span className="break-words">{row.original.customerName ?? "–"}</span> })]),
    column.accessor((row) => row.quotationDate ?? "", { id: "quotationDate", header: "Quotation Date", size: 140, cell: ({ row }) => formatDate(row.original.quotationDate) ?? "–" }),
    column.accessor((row) => row.requiredDeliveryDate ?? "", { id: "delivery", header: "Required Delivery Date", size: 170, cell: ({ row }) => formatDate(row.original.requiredDeliveryDate) ?? "–" }),
    column.accessor("products", { header: "No of Products", size: 120 }),
    column.accessor("totalPacks", { header: "Total Packs", size: 120, cell: ({ row }) => row.original.totalPacks.toLocaleString() }),
    column.accessor("status", { header: "Status", size: 190, cell: ({ row }) => <QuotationStatusBadge status={row.original.status} /> }),
    column.display({ id: "actions", header: TableMenuHeader, size: 56, cell: ({ row }) => <QuotationMenu id={row.original.id} code={row.original.code ?? "the quotation"} status={row.original.status} onDialog={setDialog} /> }),
  ]), [customerId]);
  return <div className="page-fill">
    <div className="flex flex-wrap items-center justify-end gap-2">
      {has(quotationPermissions.create) ? <Button asChild size="sm"><Link to={createTo}><Plus />Create Quotation</Link></Button> : null}
    </div>
    <ServerDataTable label="Customer quotations and orders" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
      onRowOpen={(row) => void navigate(quotationPath(row.id))}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned quotations the app could not read." : null}
      emptyTitle={search.trim() ? "No quotations match this search" : "No quotations yet"} emptyDescription={search.trim() ? "Search by quotation number or customer." : "Create a quotation to record the customer's order."} />
    <QuotationDialogs dialog={dialog} onClose={() => setDialog(null)} />
  </div>;
}
