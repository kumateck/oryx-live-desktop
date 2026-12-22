import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PackLines, PackSize, Packs } from "@/modules/finished-goods-notes/components/note-columns";
import { packsOf } from "@/modules/finished-goods-notes/lib/receipt";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatMonthYear } from "@/shared/format/dates";
import { daysUntil, dueState, dueText } from "@/shared/format/due-dates";
import { formatCount } from "@/shared/packing/packs";
import { batchStates, type BatchStock } from "../lib/batch-stock";

function Expiry({ batch }: { batch: BatchStock }) {
  const days = daysUntil(batch.expires);
  return <div><div>{formatMonthYear(batch.expires) ?? "–"}</div>
    {days !== null && days > 0 && dueState(days) === "soon" && batch.state !== "gone" ? <div className="text-xs text-amber-700 dark:text-amber-400">Expires {dueText(days)}</div>
      : <div className="text-xs text-muted-foreground">Made {formatMonthYear(batch.made) ?? "–"}</div>}</div>;
}

function Status({ batch }: { batch: BatchStock }) {
  const { label, tone } = batchStates[batch.state];
  const blocked = packsOf(batch.blocked, batch.layout);
  return <div className="space-y-1"><Badge variant={tone}>{label}</Badge>
    {batch.holdReason ? <div className="break-words text-xs text-muted-foreground">{batch.holdReason}</div> : null}
    {batch.blocked > 0 && blocked !== null ? <div className="text-xs text-muted-foreground">{formatCount(blocked)} {blocked === 1 ? "pack" : "packs"} cannot be used now</div> : null}</div>;
}

const column = dataTableColumns<BatchStock>();
const quantity = (id: "physical" | "reserved" | "available" | "dispatched", header: string) =>
  column.accessor(id, { header, size: 120, cell: ({ row }) => row.original[id] ? <PackLines value={row.original[id]} note={row.original} /> : <span className="text-muted-foreground">None</span> });

/** The product's stock, one row per batch. Opening a batch shows its movements. */
export function BatchStockTable({ rows, loading, error, onRetry, onOpen }: { rows: readonly BatchStock[]; loading: boolean; error: string | null; onRetry: () => void; onOpen: (batchId: string) => void }) {
  const columns = column.columns([
    column.accessor((row) => row.batchNumber ?? "", { id: "batch", header: "Batch", size: 170, cell: ({ row }) => { const { batchId, batchNumber, packing, perShipper } = row.original;
      return <div>{batchId ? <Button type="button" variant="link" className="h-auto p-0 font-medium" aria-label={`Movements of batch ${batchNumber ?? "without a number"}`} onClick={() => onOpen(batchId)}>{batchNumber ?? "No number"}</Button> : <span className="font-medium">{batchNumber ?? "–"}</span>}
        <PackSize packing={packing} perShipper={perShipper} /></div>; } }),
    column.accessor((row) => row.expires ?? "", { id: "expiry", header: "Expiry", size: 120, cell: ({ row }) => <Expiry batch={row.original} /> }),
    column.accessor("received", { header: "Received", size: 150, cell: ({ row }) => { const sent = packsOf(row.original.total, row.original.layout);
      return <div><Packs value={row.original.received} note={row.original} />{row.original.total !== row.original.received && sent !== null ? <div className="text-xs text-muted-foreground">of {formatCount(sent)} transferred</div> : null}</div>; } }),
    quantity("dispatched", "Sent out"), quantity("physical", "In stock"), quantity("reserved", "Reserved for orders"), quantity("available", "Free to use"),
    column.accessor((row) => batchStates[row.state].label, { id: "status", header: "Status", size: 170, cell: ({ row }) => <Status batch={row.original} /> }),
  ]);
  return <ClientDataTable label="Stock by batch" columns={columns} rows={rows} getRowId={(row) => row.id} fill={false} loading={loading} onRetry={onRetry} error={error}
    emptyTitle="No received batches" emptyDescription="Batches appear here once the store confirms their receipt." />;
}
