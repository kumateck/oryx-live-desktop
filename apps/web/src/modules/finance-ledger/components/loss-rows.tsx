import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney } from "@/shared/procurement/price";
import { lossBands, lossOf, owedBy, type LossRow } from "../lib/credit";
import { statementAmount } from "../lib/statements";
import { Figure } from "./figures";

const right = "text-right tabular-nums";

/** What the allowance should be, what it is, and so what will be posted. */
export function LossFigures({ needed, held, symbol }: { needed: number; held: number; symbol: string | null }) {
  const change = needed - held;
  return <dl className="grid gap-2 sm:grid-cols-3"><Figure label="Expected not to be paid" value={formatMoney(needed, symbol)} /><Figure label="Set aside already" value={statementAmount(held, symbol)} /><Figure label={change < 0 ? "Taken back into profit" : "To set aside now"} value={formatMoney(Math.abs(change), symbol)} /></dl>;
}

/** Each customer with what it owes by age, and the loss expected on it. */
export function LossRows({ rows, symbol }: { rows: readonly LossRow[]; symbol: string | null }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">No customer owed anything on this day.</p>;
  const cell = (value: number) => value === 0 ? "–" : statementAmount(value, null);
  return <div className="max-h-80 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Expected loss by customer" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[24%]">Customer</TableHead>{lossBands.map(([name, label]) => <TableHead key={name} className="whitespace-normal text-right">{label}</TableHead>)}<TableHead className="whitespace-normal text-right">Owes{symbol ? `, ${symbol}` : ""}</TableHead><TableHead className="whitespace-normal text-right">Expected loss</TableHead></TableRow></TableHeader>
    <TableBody>{rows.map((row, index) => <TableRow key={row.partyId ?? index}><TableCell className="whitespace-normal break-words">{row.name}{row.reason ? <div className="text-xs text-muted-foreground">Assessed: {row.reason}</div> : null}</TableCell>{lossBands.map(([name]) => <TableCell key={name} className={right}>{cell(row[name])}</TableCell>)}<TableCell className={right}>{cell(owedBy(row))}</TableCell><TableCell className={right}>{cell(lossOf(row))}{row.assessed === null ? null : <div className="whitespace-normal text-xs text-muted-foreground">{cell(row.byRates)} by the rates</div>}</TableCell></TableRow>)}</TableBody></Table></div>;
}
