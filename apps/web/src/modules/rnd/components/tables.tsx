import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { z } from "zod";
import { TableMenu, TableMenuHeader, type ActionEntry } from "@/shared/actions";
import { ListDataTable, ServerDataTable, dataTableColumns, pageMeta, useServerTable, type DataTableRow } from "@/shared/datatable";
import { PrintTable } from "@/shared/print/print-sheet";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import type { Signature } from "../lib/api";
import { signatureMeanings, word } from "../lib/labels";
import { signaturePath } from "@/shared/images/signature-path";

export interface Col<T> { id: string; header: string; size?: number; text: (row: T) => string | number | null | undefined; cell?: (row: T) => ReactNode }

/** What a table inside a panel has beside an open side menu on a 1280-pixel screen. */
const tableWidth = 832;
const menuWidth = 56;
/** Widths that let a table with many columns show its last ones without sideways scrolling. Text wraps in the width it gets. */
export function columnWidths(sizes: readonly (number | undefined)[], menu: boolean): number[] {
  const room = tableWidth - (menu ? menuWidth : 0), named = sizes.reduce<number>((sum, size) => sum + (size ?? 0), 0), open = sizes.filter((size) => !size).length;
  const flexible = Math.max(96, Math.min(200, Math.floor((room - named) / Math.max(open, 1)))), total = named + flexible * open;
  return sizes.map((size) => Math.floor((size ?? flexible) * Math.min(1, room / total)));
}

type RowMenu = { label: string; items: ActionEntry[] };
/** Columns that show words, with an optional action menu at the end. `cell` replaces the plain words where a badge or link is clearer. */
export interface Columns<T> { defs: readonly Col<T>[]; menu: ((row: T) => RowMenu) | undefined }
export const cols = <T extends DataTableRow>(defs: readonly Col<T>[], menu?: (row: T) => RowMenu): Columns<T> => ({ defs, menu });

const actionsId = "actions";
/** Draws one cell from the table's present columns, which the list hands down. */
const CellContext = createContext<((at: number, id: string) => ReactNode) | null>(null);
function Cell({ at, id }: { at: number; id: string }) { return useContext(CellContext)?.(at, id) ?? null; }
const shapeSchema = z.array(z.tuple([z.string(), z.string(), z.number()]));

/**
 * The table keeps the same columns while their names and widths stay the same. New columns on every render would rebuild each row, so a
 * refresh in the background would close a menu the person has just opened.
 */
function useSteadyColumns<T extends DataTableRow>({ defs, menu }: Columns<T>, rows: readonly T[]) {
  const widths = columnWidths(defs.map((def) => def.size), Boolean(menu));
  const shape = JSON.stringify([...defs.map((def, index) => [def.id, def.header, widths[index] ?? 96]), ...(menu ? [[actionsId, "", menuWidth]] : [])]);
  const columns = useMemo(() => shapeSchema.parse(JSON.parse(shape)).map(([id, header, size]) => dataTableColumns<T>().display({
    id, size, enableSorting: false, enableHiding: id !== actionsId, header: id === actionsId ? () => <TableMenuHeader /> : header, cell: ({ row }) => <Cell at={row.index} id={id} /> })), [shape]);
  const draw = (at: number, id: string): ReactNode => {
    const row = rows[at];
    if (row === undefined) return null;
    if (id === actionsId && menu) { const entry = menu(row); return <TableMenu label={`Actions for ${entry.label}`} items={entry.items} />; }
    const def = defs.find((item) => item.id === id);
    return def?.cell ? def.cell(row) : <span className="break-words">{def?.text(row) ?? "–"}</span>;
  };
  return { columns, draw };
}

/** A main line in bold with a quieter line under it. */
export function Two({ main, sub }: { main: ReactNode; sub?: ReactNode }) {
  return <span className="block min-w-0 break-words"><span className="font-medium">{main}</span>{sub ? <span className="block text-muted-foreground">{sub}</span> : null}</span>;
}

interface PagedData<T> { data?: T[] | null; pageIndex?: number; totalRecordCount?: number }
interface PagedQuery<T> { currentData?: PagedData<T> | undefined; isLoading: boolean; isFetching: boolean; error?: Parameters<typeof apiErrorMessage>[0]; refetch: () => void }
type TableState = ReturnType<typeof useServerTable>;

/** A list the server pages. A row opens its record when `to` is given. */
export function PagedList<T extends DataTableRow & { id?: string }>({ label, query, table, columns, emptyTitle, emptyDescription, to, fill }: {
  label: string; query: PagedQuery<T>; table: TableState; columns: Columns<T>; emptyTitle: string; emptyDescription: string; to?: (row: T) => string; fill?: boolean }) {
  const navigate = useNavigate();
  const rows = query.currentData?.data ?? [], { columns: steady, draw } = useSteadyColumns(columns, rows);
  return <CellContext value={draw}><ServerDataTable label={label} columns={steady} rows={rows} getRowId={(row) => row.id ?? ""} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : null} onRetry={() => query.refetch()}
    emptyTitle={emptyTitle} emptyDescription={emptyDescription} {...(fill === undefined ? {} : { fill })} {...(to ? { onRowOpen: (row: T) => { void navigate(to(row)); } } : {})} /></CellContext>;
}

/** A short list inside a record. */
export function RowList<T extends DataTableRow>({ label, rows, columns, rowId, empty, to }: { label: string; rows: readonly T[] | null | undefined; columns: Columns<T>; rowId: (row: T) => string; empty: string; to?: (row: T) => string }) {
  const navigate = useNavigate(), { columns: steady, draw } = useSteadyColumns(columns, rows ?? []);
  return rows?.length ? <CellContext value={draw}><ListDataTable label={label} columns={steady} rows={rows} getRowId={rowId} {...(to ? { onRowOpen: (row: T) => { void navigate(to(row)); } } : {})} /></CellContext> : <p className="text-sm text-muted-foreground">{empty}</p>;
}

/** The same columns on paper, as words. */
export function PrintRows<T>({ title, rows, defs, empty }: { title: string; rows: readonly T[]; defs: readonly Col<T>[]; empty: string }) {
  return <PrintTable caption={title} rows={rows} rowKey={(_, index) => String(index)} empty={empty} columns={defs.map((def) => ({ id: def.id, header: def.header, cell: (row: T) => def.text(row) ?? "" }))} />;
}

/** Every signature on a record. A table, because the same meaning can be signed several times. */
export function PrintSigned({ signatures }: { signatures: readonly Signature[] | null | undefined }) {
  return <PrintTable caption="Signatures" rows={signatures ?? []} rowKey={(row, index) => row.id ?? String(index)} empty="Nobody has signed yet." columns={[
    { id: "meaning", header: "Meaning", cell: (row) => word(signatureMeanings, row.meaning) },
    { id: "name", header: "Signed by", cell: (row) => row.signerName },
    { id: "signature", header: "Signature", cell: (row) => { const image = signaturePath(row.signature); return image ? <img className="print-signature-image" src={image} alt={`Signature of ${row.signerName ?? "signer"}`} /> : null; } },
    { id: "when", header: "Signed at", cell: (row) => formatDateTime(row.signedAt) },
  ]} />;
}
