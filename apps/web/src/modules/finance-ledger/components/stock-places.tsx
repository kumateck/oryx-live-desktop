import { useMemo } from "react";
import { cn } from "cn";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useStockValueQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { bookValue, costMethodLabel, differs, placeLabel, stockValueSchema, type StockValue } from "../lib/stock";
import { ProblemNote } from "./ledger-frame";

function Place({ label, row, chosen, onChoose }: { label: string; row: StockValue["total"]; chosen: boolean; onChoose: () => void }) {
  return <button type="button" aria-pressed={chosen} onClick={onChoose} className={cn("min-w-0 rounded-lg border bg-card px-3 py-2 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring", chosen && "border-primary ring-1 ring-primary")}>
    <span className="block text-xs text-muted-foreground">{label}</span><span className="block text-sm font-medium break-words tabular-nums">{statementAmount(bookValue(row), null)}</span>
    <span className="block text-xs text-muted-foreground">{row.batches.toLocaleString("en-US")} {row.batches === 1 ? "batch" : "batches"}</span>
    {row.withoutBatch ? <span className="block text-xs text-muted-foreground">{statementAmount(row.withoutBatch, null)} without a batch</span> : null}
    {differs(row) ? <span className="block text-xs font-medium text-destructive">Ledger: {statementAmount(row.ledger, null)}</span> : null}
  </button>;
}

/** What stock is worth in each place, checked against the ledger. A place also chooses the batches below. */
export function StockPlaces({ company, asOf, place, onChoose }: { company: LedgerCompany; asOf: string; place: number | null; onChoose: (place: number | null) => void }) {
  const query = useStockValueQuery({ ...ledgerAudit.stock, companyId: company.id, asOf }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? stockValueSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The value of stock could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading stock value"><Skeleton className="h-24 w-full" /></div>;
  const stock = parsed.data; const symbol = company.ledgerCurrency.symbol;
  if (!stock.places.length) return <p className="text-sm text-muted-foreground">No account is used for stock yet. Choose one on the accounts page.</p>;
  return <section aria-label="Stock value" className="shrink-0 space-y-2">
    <p role="status" className={stock.agrees ? "text-sm text-muted-foreground" : "text-sm font-medium text-destructive"}>{stock.agrees ? `Agrees with the ledger: ${statementAmount(stock.total.ledger, symbol)}.`
      : `Does not agree with the ledger: the accounts say ${statementAmount(stock.total.ledger, symbol)}, the stock ${statementAmount(bookValue(stock.total), symbol)}. Tell your administrator.`} Valued by: {costMethodLabel(stock.method).toLowerCase()}.</p>
    <div role="group" aria-label="Batches in" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      <Place label="All places" row={stock.total} chosen={place === null} onChoose={() => onChoose(null)} />
      {stock.places.map((row) => <Place key={row.place} label={placeLabel(row.place)} row={row} chosen={row.place === place} onChoose={() => onChoose(row.place)} />)}</div>
    {stock.total.withoutBatch ? <p className="text-xs text-muted-foreground">Without a batch: entries by hand, and what was posted before ORYX kept stock by batch.</p> : null}
  </section>;
}
