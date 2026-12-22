import { useMemo } from "react";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PackLines } from "@/modules/finished-goods-notes/components/note-columns";
import { warehouseApi } from "@/shared/api/generated/warehouse";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { RichTextView } from "@/shared/rich-text/rich-text-view";
import { usePageSearch } from "@/shared/search/page-search";
import { toLargestUnit } from "@/shared/units/quantity";
import { audit } from "../approved-products";
import type { BatchStock } from "../lib/batch-stock";
import { movementText } from "../lib/stock-movement";

const { useGetApiV1WarehouseBincardinformationByProductIdProductQuery } = warehouseApi;
const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const entries = z.array(z.object({ id: z.string().nullish(), createdAt: z.string().nullish(), description: text, wayBill: text, arNumber: text, quantityReceived: amount, quantityIssued: amount, balanceQuantity: amount, uoM: z.object({ symbol: text }).nullish(),
  batch: z.object({ id: z.string().nullish(), batchNumber: text, manufacturingDate: z.string().nullish(), expiryDate: z.string().nullish() }).nullish() })).nullish()
  .transform((value) => (value ?? []).map((entry, index) => ({ ...entry, id: entry.id ?? `entry-${index}`, unit: entry.uoM?.symbol ?? null, text: movementText(entry.description, entry.quantityReceived, entry.quantityIssued) })));
type Entry = z.infer<typeof entries>[number];
type Layouts = ReadonlyMap<string, BatchStock | null>;

/** The packing style of each batch, or null when a batch was packed in more than one: its entries do not say which. */
function layoutsOf(batches: readonly BatchStock[]): Layouts {
  const found = new Map<string, BatchStock | null>();
  for (const batch of batches) if (batch.batchId) found.set(batch.batchId, found.has(batch.batchId) ? null : batch);
  return found;
}

function Amount({ value, entry, layouts, sign }: { value: number; entry: Entry; layouts: Layouts; sign?: "+" | "−" }) {
  if (sign && !value) return <span className="text-muted-foreground">–</span>;
  const batch = layouts.get(entry.batch?.id ?? "");
  const shown = batch?.layout.baseUnitsPerPack ? <PackLines value={value} note={batch} /> : <span className="font-medium">{toLargestUnit(value, entry.unit, "calculated")?.text ?? value.toLocaleString()}</span>;
  return sign ? <div className={sign === "+" ? "flex gap-1 text-emerald-700 dark:text-emerald-400" : "flex gap-1 text-destructive"}><span aria-hidden="true">{sign}</span>{shown}</div> : shown;
}

const column = dataTableColumns<Entry>();
const columnsFor = (layouts: Layouts) => column.columns([
  column.accessor((row) => row.createdAt ?? "", { id: "date", header: "Date", size: 110, enableSorting: false, cell: ({ row }) => formatDate(row.original.createdAt) ?? "–" }),
  column.display({ id: "what", header: "What happened", size: 300, cell: ({ row }) => { const { text: said, wayBill, arNumber } = row.original; const reference = said.reference ?? (wayBill ? `Waybill ${wayBill}` : null);
    return <div className="min-w-0 space-y-0.5"><div className="font-medium">{said.title}</div>
      {reference || arNumber ? <div className="text-xs text-muted-foreground">{[reference, arNumber ? `AR ${arNumber}` : null].filter(Boolean).join(" · ")}</div> : null}
      {said.note ? <RichTextView html={said.note} className="text-xs text-muted-foreground" /> : null}</div>; } }),
  column.display({ id: "batch", header: "Batch", size: 150, cell: ({ row }) => <div><div className="font-medium">{row.original.batch?.batchNumber ?? "–"}</div>
    <div className="text-xs text-muted-foreground">Mfg {formatMonthYear(row.original.batch?.manufacturingDate) ?? "–"}</div><div className="text-xs text-muted-foreground">Exp {formatMonthYear(row.original.batch?.expiryDate) ?? "–"}</div></div> }),
  column.display({ id: "in", header: "In", size: 130, cell: ({ row }) => <Amount value={row.original.quantityReceived} entry={row.original} layouts={layouts} sign="+" /> }),
  column.display({ id: "out", header: "Out", size: 130, cell: ({ row }) => <Amount value={row.original.quantityIssued} entry={row.original} layouts={layouts} sign="−" /> }),
  column.display({ id: "balance", header: "Left in batch", size: 130, cell: ({ row }) => <Amount value={row.original.balanceQuantity} entry={row.original} layouts={layouts} /> }),
]);

const every = "all";
/** Every time stock of the product came in or went out, newest first, for all batches or one. */
export function BinCard({ productId, batches, batchId, onBatch }: { productId: string; batches: readonly BatchStock[]; batchId: string | null; onBatch: (batchId: string | null) => void }) {
  const search = usePageSearch("the bin card");
  const table = useServerTable({ pageSize: 50, resetKey: `${search}|${batchId ?? ""}` });
  const query = useGetApiV1WarehouseBincardinformationByProductIdProductQuery({ ...audit, productId, page: table.page, pageSize: table.pageSize, searchQuery: search, ...(batchId ? { batchId } : {}) });
  const parsed = useMemo(() => query.data ? entries.safeParse(query.data.data ?? []) : null, [query.data]);
  const columns = useMemo(() => columnsFor(layoutsOf(batches)), [batches]);
  const options = useMemo(() => [...new Map(batches.flatMap((batch) => batch.batchId ? [[batch.batchId, batch.batchNumber ?? "No number"] as const] : []))], [batches]);
  const rows = parsed?.success ? parsed.data : [];
  const meta = pageMeta(query.data, table, rows.length);
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">Every time stock came in or went out, newest first. “Left in batch” is what that batch had after the movement.</p>
      <div className="flex items-center gap-2"><Label htmlFor="bin-card-batch">Batch</Label>
        <Select value={batchId ?? every} onValueChange={(next) => onBatch(next === every ? null : next)}>
          <SelectTrigger id="bin-card-batch" className="w-48"><SelectValue placeholder="Chosen batch" /></SelectTrigger>
          <SelectContent><SelectItem value={every}>All batches</SelectItem>{options.map(([id, label]) => <SelectItem key={id} value={id}>{label}</SelectItem>)}</SelectContent>
        </Select></div>
    </div>
    <ServerDataTable label="Bin card" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} fill={false}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned entries the app could not read." : null}
      emptyTitle={search.trim() ? "No movements match this search" : "No stock movements"} emptyDescription="Goods received, sent out and corrected appear here." />
  </div>;
}
