import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { usePageSearch } from "@/shared/search/page-search";
import { useExpenseDocuments } from "../hooks/use-expense-documents";
import { documentPath, type ExpenseBook } from "../lib/expense-books";
import { documentNote, expenseKind, expenseStatus, expenseStatuses, expenseStatusLabel, kindInfo, totalsText, type ExpenseDocument } from "../lib/expenses";
import { dateText, ledgerDate, type LedgerCompany } from "../lib/ledger";

const column = dataTableColumns<ExpenseDocument>();
const views = [{ value: "", label: "All" }, ...expenseStatuses.filter((item) => item.value !== expenseStatus.cancelled && item.value !== expenseStatus.reversed).map((item) => ({ value: String(item.value), label: item.label }))];

export function ExpenseStatusBadge({ status }: { status: number }) {
  return <Badge variant={status === expenseStatus.approved ? "default" : status === expenseStatus.rejected || status === expenseStatus.reversed ? "destructive" : status === expenseStatus.submitted ? "secondary" : "outline"}>{expenseStatusLabel(status)}</Badge>;
}

/** The documents of one book, newest first. A row opens the document. */
export function DocumentsTable({ company, book, label, emptyTitle, about = null, filter = true, whoLabel = "Person" }: { company: LedgerCompany; book: ExpenseBook; label: string; emptyTitle: string; about?: string | null; filter?: boolean; whoLabel?: string }) {
  const navigate = useNavigate(); const [params, setParams] = useSearchParams();
  const search = usePageSearch(label.toLowerCase()).trim(); const status = filter ? params.get("status") ?? "" : "";
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${book}|${status}|${search}|${about ?? ""}` });
  const { query, rows, problem } = useExpenseDocuments(company, book, { page: table.page, pageSize: table.pageSize, search, about, status: status === "" ? null : Number(status) });
  const meta = pageMeta(query.currentData, table, rows.length); const today = dateText(new Date());
  const single = book === "expense-claims" || book === "staff-advances" || book === "staff-advance-returns" || book === "service-bills" || book === "prepaid-ends";
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: "Number", size: 100 }),
    column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    ...(single ? [] : [column.accessor((row) => kindInfo(row.kind).label, { id: "kind", header: "Kind", size: 160 })]),
    column.accessor((row) => row.title ?? "", { id: "title", header: "What it is for", size: 260, cell: ({ row }) => <span className="whitespace-normal break-words">{row.original.title}</span> }),
    ...(book === "my-expenses" || about ? [] : [column.accessor((row) => row.who ?? "", { id: "who", header: whoLabel, size: 170 })]),
    column.accessor((row) => totalsText(row), { id: "total", header: "Amount", size: 150 }),
    column.accessor("status", { header: "Status", size: 170, cell: ({ row }) => { const note = documentNote(row.original, today); return <div><ExpenseStatusBadge status={row.original.status} />{note ? <div className={`text-xs ${note === "Late" ? "text-destructive" : "text-muted-foreground"}`}>{note}{row.original.kind === expenseKind.advance && row.original.open ? `, ${row.original.open.toLocaleString("en-US")} left` : ""}</div> : null}</div>; } }),
  ]), [about, book, single, today, whoLabel]);
  return <>
    {filter ? <div role="group" aria-label="Status" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.value} size="sm" variant={item.value === status ? "default" : "outline"} aria-pressed={item.value === status}
      onClick={() => setParams((current) => { const next = new URLSearchParams(current); if (item.value) next.set("status", item.value); else next.delete("status"); return next; }, { replace: true })}>{item.label}</Button>)}</div> : null}
    <ServerDataTable label={label} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(documentPath(book, row.id, company.id))} error={problem} emptyTitle={search ? "Nothing matches" : emptyTitle} />
  </>;
}
