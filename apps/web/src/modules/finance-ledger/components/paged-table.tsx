import { useMemo, type ReactNode } from "react";
import type { z } from "zod";
import { ServerDataTable, pageMeta, type DataTableColumn, type DataTableRow, type DataTableSelection, type useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";

interface PagedQuery {
  currentData?: { data?: readonly object[] | null; pageIndex?: number | null; totalRecordCount?: number | null } | undefined;
  isLoading: boolean; isFetching: boolean; error?: Parameters<typeof apiErrorMessage>[0]; refetch: () => object;
}

export const rightHead = (label: string) => () => <div className="text-right">{label}</div>;
export const rightCell = (value: ReactNode) => <div className="text-right tabular-nums">{value}</div>;
/** A main line with smaller words under it. Long names wrap, so the page never scrolls sideways. */
export const twoLines = (main: ReactNode, under?: ReactNode) => <div className="whitespace-normal break-words"><div>{main}</div>{under ? <div className="text-xs text-muted-foreground">{under}</div> : null}</div>;

/** One page of rows from the server, read with their schema, in the shared table. */
export function PagedTable<T extends DataTableRow & { id: string }>({ label, query, schema, table, columns, unread, empty, selection, onRowOpen }: {
  label: string; query: PagedQuery; schema: z.ZodType<T>; table: ReturnType<typeof useServerTable>; columns: readonly DataTableColumn<T>[]; unread: string; empty: string; selection?: DataTableSelection<T>; onRowOpen?: (row: T) => void }) {
  const parsed = useMemo(() => query.currentData ? schema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData, schema]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  return <ServerDataTable label={label} columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? unread : null} emptyTitle={empty} selection={selection} onRowOpen={onRowOpen} />;
}
