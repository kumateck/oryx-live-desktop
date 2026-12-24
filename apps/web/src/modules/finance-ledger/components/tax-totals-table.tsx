import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { statementAmount } from "../lib/statements";
import { isPurchase, percent, taxKindLabel, taxTreatmentLabel, type TaxTotal } from "../lib/tax";

/** What the documents of a period add up to, for each tax. Amounts are in the tax currency. */
export function TaxTotalsTable({ totals, symbol, label }: { totals: readonly TaxTotal[]; symbol: string | null; label: string }) {
  if (!totals.length) return <p className="text-sm text-muted-foreground">No document with tax in these days.</p>;
  return <Table aria-label={label} className="table-fixed"><TableHeader><TableRow><TableHead>Tax code</TableHead><TableHead className="w-36">For</TableHead><TableHead>Tax or levy</TableHead><TableHead className="w-24 text-right">Documents</TableHead><TableHead className="w-40 text-right">Value</TableHead><TableHead className="w-36 text-right">Tax</TableHead></TableRow></TableHeader>
    <TableBody>{totals.map((item) => <TableRow key={`${item.code}:${item.part}:${String(item.rate)}:${String(item.claimable)}`}>
      <TableCell className="whitespace-normal break-words">{item.name}<div className="text-xs text-muted-foreground">{item.code}</div></TableCell>
      <TableCell className="whitespace-normal">{taxKindLabel(item.kind)}{item.treatment ? <div className="text-xs text-muted-foreground">{taxTreatmentLabel(item.treatment)}</div> : isPurchase(item.kind) && !item.claimable ? <div className="text-xs text-muted-foreground">Cannot be claimed</div> : null}</TableCell>
      <TableCell className="whitespace-normal break-words">{item.part} {percent(item.rate)}</TableCell><TableCell className="text-right tabular-nums">{item.documents}</TableCell>
      <TableCell className="text-right tabular-nums">{statementAmount(item.taxBase, symbol)}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(item.taxAmount, symbol)}</TableCell></TableRow>)}</TableBody></Table>;
}
