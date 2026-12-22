import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { dollars, unitDollars, type CostTopUp } from "../lib/landed-costs";

/** Charges that came after the invoice was costed, split between stock on hand and stock already used. */
export function LandedCostTopUps({ topUps }: { topUps: readonly CostTopUp[] }) {
  if (!topUps.length) return null;
  return <section aria-label="Top-ups" className="space-y-3"><h2 className="font-semibold">Top-ups</h2>
    {topUps.map((topUp) => <div key={topUp.id} className="space-y-2 rounded-lg border p-3">
      <p className="text-sm">{dollars(topUp.amountUsd)} shared on {formatDate(topUp.postedAt)}. {dollars(topUp.onHandUsd)} raised the cost of stock on hand;
        {" "}{dollars(topUp.usedUsd)} for stock already used is a cost of {formatMonthYear(topUp.month)}.</p>
      <Table aria-label={`Top-up of ${formatDate(topUp.postedAt) ?? ""}`}><TableHeader><TableRow><TableHead>Material</TableHead><TableHead>Batch</TableHead><TableHead className="text-right">Per unit</TableHead>
        <TableHead className="text-right">On hand</TableHead><TableHead className="text-right">Used</TableHead></TableRow></TableHeader>
        <TableBody>{topUp.batches.map((batch, index) => <TableRow key={`${batch.batchNumber ?? "none"}-${index}`}>
          <TableCell className="whitespace-normal break-words">{batch.materialName}</TableCell><TableCell className="whitespace-normal break-words">{batch.batchNumber ?? "Not in stock yet"}</TableCell>
          <TableCell className="text-right">{unitDollars(batch.perUnitUsd)}</TableCell>
          <TableCell className="text-right">{dollars(batch.onHandUsd)}<span className="block text-xs text-muted-foreground">{formatQuantityNumber(batch.onHandQuantity, "calculated")} {batch.unit}</span></TableCell>
          <TableCell className="text-right">{dollars(batch.usedUsd)}<span className="block text-xs text-muted-foreground">{formatQuantityNumber(batch.usedQuantity, "calculated")} {batch.unit}</span></TableCell>
        </TableRow>)}</TableBody></Table>
    </div>)}</section>;
}
