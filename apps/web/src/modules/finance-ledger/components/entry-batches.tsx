import { Link } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { stockValueAccess, traceAccess } from "../lib/access";
import type { LedgerCompany, StockMove } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { amountOf, batchPath, partLabel, placeLabel } from "../lib/stock";
import { tracePath } from "../lib/trace";

/** A quantity or value that left a place stands in brackets, like a credit balance. */
export const moveQuantity = (move: StockMove) => move.quantity ? move.quantity < 0 ? `(${amountOf(-move.quantity, move.unit)})` : amountOf(move.quantity, move.unit) : "";

/** What an entry did to each batch. The batch page and the trace each have their own key. */
export function EntryBatches({ moves, company }: { moves: readonly StockMove[]; company: LedgerCompany }) {
  const { allows } = useAccess(); const linked = allows(stockValueAccess); const traced = allows(traceAccess);
  return <section aria-label="Batches" className="space-y-2"><h2 className="font-medium">Batches</h2>
    <div className="rounded-lg border bg-card"><Table aria-label="Batches of this entry" className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[36%]">Batch</TableHead><TableHead className="w-[28%]">Place</TableHead><TableHead className="w-[18%] text-right">Quantity</TableHead><TableHead className="w-[18%] text-right">Value</TableHead></TableRow></TableHeader>
      <TableBody>{moves.map((move) => <TableRow key={move.id}>
        <TableCell className="whitespace-normal break-words"><div className="font-medium">{linked ? <Link className="underline" to={batchPath(move.batchId, company.id)}>{move.batch}</Link> : move.batch}</div><div className="text-xs text-muted-foreground">{move.item}{traced ? <> · <Link className="underline" aria-label={`Trace batch ${move.batch}`} to={tracePath(move.batchId, company.id)}>Trace</Link></> : null}</div></TableCell>
        <TableCell className="whitespace-normal break-words"><div>{placeLabel(move.place)}</div>{move.part === null ? null : <div className="text-xs text-muted-foreground">{partLabel(move.part)}{move.from ? ` from ${move.from}` : ""}</div>}</TableCell>
        <TableCell className="text-right tabular-nums">{moveQuantity(move)}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(move.value, company.ledgerCurrency.symbol)}</TableCell></TableRow>)}</TableBody>
    </Table></div></section>;
}
