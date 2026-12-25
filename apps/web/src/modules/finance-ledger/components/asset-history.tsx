import { useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMonthYear } from "@/shared/format/dates";
import { useAssetHistoryQuery, useAssetScheduleQuery } from "../api/ledger-api";
import { useRead } from "../hooks/use-read";
import { assetMoveSchema, moveLabel, scheduleSchema, type AssetMove } from "../lib/assets";
import { ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { EntryLink, RowsSkeleton } from "./figures";
import { ProblemNote } from "./ledger-frame";

const column = dataTableColumns<AssetMove>();

/** Every entry that touched the asset, and what it was worth after it. */
export function AssetHistory({ company, id }: { company: LedgerCompany; id: string }) {
  const table = useServerTable({ pageSize: 20, resetKey: id });
  const query = useAssetHistoryQuery({ ...ledgerAudit.assets, companyId: company.id, id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? assetMoveSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const amount = (value: number, always = false) => <div className="text-right tabular-nums">{value || always ? statementAmount(value, null) : ""}</div>; const head = (name: string) => <div className="text-right">{name}</div>;
    return column.columns([
      column.accessor("date", { header: "Date", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor("kind", { header: "What happened", size: 260, cell: ({ row: { original: move } }) => <div className="whitespace-normal break-words">{moveLabel(move.kind)}{move.reversal ? ", reversed" : ""}<div className="text-xs text-muted-foreground">{move.reason}</div></div> }),
      column.accessor("entryNumber", { header: "Entry", size: 90, cell: ({ row }) => <EntryLink id={row.original.entryId} number={row.original.entryNumber} company={company.id} /> }),
      column.accessor("cost", { header: () => head("Cost"), size: 110, cell: ({ row }) => amount(row.original.cost) }), column.accessor("depreciation", { header: () => head("Depreciation"), size: 110, cell: ({ row }) => amount(row.original.depreciation) }),
      column.accessor("result", { header: () => head("Gain or loss"), size: 105, cell: ({ row }) => amount(row.original.result) }), column.accessor("value", { header: () => head("Value after"), size: 110, cell: ({ row }) => amount(row.original.value, true) }),
    ]);
  }, [company.id]);
  return <ServerDataTable label="History" columns={columns} rows={rows} getRowId={(row) => `${row.entryId}:${row.kind}`} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The history could not be read." : null} emptyTitle="Nothing is posted yet" />;
}

/** What was charged each month, and the plan for the months to come. */
export function AssetScheduleTable({ company, id }: { company: LedgerCompany; id: string }) {
  const query = useAssetScheduleQuery({ ...ledgerAudit.assets, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, scheduleSchema, "The plan could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading the plan" />;
  if (!data.rows.length) return <p className="text-sm text-muted-foreground">{data.byUnits ? "It is charged by what it makes, so there is no plan by month." : "Nothing is depreciated."}</p>;
  return <div className="max-h-96 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Depreciation by month" className="table-fixed"><TableHeader><TableRow><TableHead>Month</TableHead><TableHead>Standing</TableHead><TableHead className="text-right">Depreciation</TableHead><TableHead className="text-right">Value after</TableHead></TableRow></TableHeader>
    <TableBody>{data.rows.map((row) => <TableRow key={`${row.month}:${String(row.posted)}`}><TableCell>{formatMonthYear(row.month)}</TableCell><TableCell className={row.posted ? "" : "text-muted-foreground"}>{row.posted ? "Posted" : "Planned"}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(row.charge, null)}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(row.value, null)}</TableCell></TableRow>)}</TableBody></Table></div>;
}
