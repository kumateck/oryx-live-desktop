import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useCommercialTransactionsQuery } from "../api/commercial-transaction-api";
import { commercialAudit, summarySchema, transactionStatus, transactionStatusLabel } from "../lib/commercial-transactions";
import { CommercialTransactionItem } from "./commercial-transaction-item";
import { CostingTabs } from "./costing-tabs";

const statuses = [{ value: "all", label: "All statuses" }, { value: String(transactionStatus.priced), label: "Priced" },
  ...[transactionStatus.awaitingApproval, transactionStatus.documented, transactionStatus.pfiSent, transactionStatus.approved, transactionStatus.recostRequired, transactionStatus.rejected, transactionStatus.cancelled]
    .map((value) => ({ value: String(value), label: transactionStatusLabel(value) }))];

/** Costing tab 2: commercial transactions, newest first; each opens to show its packing lists and priced lines. */
export function CommercialTransactionsPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status");
  const statusValue = Object.values(transactionStatus).find((value) => String(value) === status) ?? null;
  const search = usePageSearch("commercial transactions");
  const table = useServerTable({ pageSize: 20, resetKey: `${status ?? ""}|${search}` });
  const query = useCommercialTransactionsQuery({ ...commercialAudit, ...(statusValue === null ? {} : { status: statusValue }),
    page: table.page, pageSize: table.pageSize, searchQuery: search }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? summarySchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : [];
  const meta = pageMeta(query.currentData, table, rows.length);
  const lastPage = Math.max(1, Math.ceil(meta.totalRows / table.pageSize));
  return <section className="page-fill">
    <header><h1 className="text-xl font-semibold">Costing</h1>
      <p className="text-sm text-muted-foreground">Commercial transactions consolidated from customers' packing lists, each with its prices and their source.</p></header>
    <CostingTabs />
    <Select value={status ?? "all"} onValueChange={(value) => setParams((current) => { const next = new URLSearchParams(current);
      if (value === "all") next.delete("status"); else next.set("status", value); return next; }, { replace: true })}>
      <SelectTrigger aria-label="Status" className="w-48"><SelectValue /></SelectTrigger>
      <SelectContent>{statuses.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
    </Select>
    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
      {query.isLoading ? <div aria-label="Loading commercial transactions" className="space-y-2">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-11 w-full" />)}</div> : null}
      {query.error || (parsed && !parsed.success) ? <div role="alert" className="flex items-center gap-2 text-sm text-destructive">
        {query.error ? apiErrorMessage(query.error) : "The commercial transactions could not be read."}<Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div> : null}
      {query.isSuccess && rows.length === 0 ? <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">No commercial transactions yet. Consolidate packing lists from Pending Packing Lists.</p> : null}
      {rows.map((row) => <CommercialTransactionItem key={row.id} transaction={row} />)}
    </div>
    {lastPage > 1 ? <nav aria-label="Pages" className="flex items-center justify-end gap-2 text-sm">
      <Button size="sm" variant="outline" disabled={table.page <= 1} onClick={() => table.onPageChange(table.page - 1)}>Previous page</Button>
      <span>Page {table.page} of {lastPage}</span>
      <Button size="sm" variant="outline" disabled={table.page >= lastPage} onClick={() => table.onPageChange(table.page + 1)}>Next page</Button></nav> : null}
  </section>;
}
