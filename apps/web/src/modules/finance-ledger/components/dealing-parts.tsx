import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney } from "@/shared/procurement/price";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { dealingName, dealingPath, dealingState, dealingStatus, kindLabel, settles, type Dealing, type DealingSummary } from "../lib/dealings";
import { ledgerDate, type LedgerCompany } from "../lib/ledger";

export function DealingBadge({ item }: { item: Pick<DealingSummary, "status" | "preparedHere" | "cancelWaitsHere"> }) {
  const bad = item.status === dealingStatus.disputed || item.status === dealingStatus.cancelled || item.status === dealingStatus.withdrawn;
  return <Badge className="h-auto whitespace-normal" variant={bad ? "destructive" : item.status === dealingStatus.accepted && item.cancelWaitsHere === null ? "default" : "secondary"}>{dealingState(item)}</Badge>;
}

/** The batches of a sale of goods. The buyer gets its own batch with the same number. */
export function DealingLots({ dealing }: { dealing: Dealing }) {
  const right = "text-right tabular-nums";
  return <section className="rounded-lg border bg-card"><Table aria-label="Batches" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[50%]">Batch</TableHead><TableHead className={right}>Quantity</TableHead><TableHead className={right}>Price</TableHead></TableRow></TableHeader>
    <TableBody>{dealing.lots.map((lot) => <TableRow key={lot.number}><TableCell className="whitespace-normal break-words"><div className="font-medium">{lot.number}</div><div className="text-xs text-muted-foreground">{lot.itemName}</div></TableCell><TableCell className={right}>{formatQuantityNumber(lot.quantity, "entered")} {lot.unit}</TableCell><TableCell className={right}>{formatMoney(lot.amount, dealing.currency.symbol)}</TableCell></TableRow>)}</TableBody></Table></section>;
}

/** What a payment settles, or what settled a dealing. */
export function DealingSettlements({ dealing, company }: { dealing: Dealing; company: LedgerCompany }) {
  return <section className="space-y-2"><h2 className="font-semibold">{settles(dealing.kind) ? "What it settles" : "Settled by"}</h2><div className="rounded-lg border bg-card"><Table aria-label={settles(dealing.kind) ? "What it settles" : "Settled by"} className="table-fixed"><TableHeader><TableRow><TableHead>Dealing</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
    <TableBody>{dealing.parts.map((part) => <TableRow key={part.dealingId}><TableCell className="whitespace-normal"><Link className="underline" to={dealingPath(company.id, part.dealingId)}>{dealingName(part.number)}</Link> <span className="text-muted-foreground">{kindLabel(part.kind)}{dealing.kind === 7 ? part.isClaim ? ", owed to this company" : ", owed by this company" : ""}</span></TableCell><TableCell>{ledgerDate(part.date)}</TableCell><TableCell className="text-right tabular-nums">{formatMoney(part.amount, dealing.currency.symbol)}</TableCell></TableRow>)}</TableBody></Table></div></section>;
}
