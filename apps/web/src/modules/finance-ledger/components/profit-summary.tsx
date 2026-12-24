import { useMemo } from "react";
import { cn } from "cn";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useBatchProfitQuery } from "../api/ledger-api";
import { ledgerAudit, roleLabel, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { marginText, profitSchema, type Profit, type ProfitChoice } from "../lib/trace";
import { ProblemNote } from "./ledger-frame";
import { Figure } from "./trace-tables";

type Check = Profit["checks"][number];
const differs = (row: Check) => Number((row.batches + row.withoutBatch).toFixed(6)) !== Number(row.ledger.toFixed(6));
const line = (row: Check) => `${roleLabel(row.role)}: ${statementAmount(row.ledger, null)}${row.withoutBatch ? `, of which ${statementAmount(row.withoutBatch, null)} without a batch` : ""}`;

/** What all batches earned in these days, checked against the ledger accounts. */
export function ProfitSummary({ company, choice }: { company: LedgerCompany; choice: ProfitChoice }) {
  const query = useBatchProfitQuery({ ...ledgerAudit.trace, companyId: company.id, from: choice.from, to: choice.to }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? profitSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The profit could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading profit"><Skeleton className="h-28 w-full" /></div>;
  const { agrees, checks, total } = parsed.data; const symbol = company.ledgerCurrency.symbol;
  return <section aria-label="Profit of all batches" className="shrink-0 space-y-2">
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"><Figure label="Sales" value={statementAmount(total.sales, symbol)} /><Figure label="Actual cost of goods sold" value={statementAmount(total.cost, symbol)} {...(total.cost === total.costInBooks ? {} : { note: `${statementAmount(total.costInBooks, null)} in the books` })} />
      <Figure label="Profit" value={statementAmount(total.profit, symbol)} /><Figure label="Part of sales" value={marginText(total.margin)} /><Figure label="Rejected or lost" value={statementAmount(total.lost, symbol)} note="Not taken off the profit" /></dl>
    <p role="status" className={agrees ? "text-sm text-muted-foreground" : "text-sm font-medium text-destructive"}>{agrees ? "Agrees with the ledger." : "Does not agree with the ledger. Tell your administrator."}</p>
    <ul aria-label="Ledger accounts" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">{checks.map((row) => <li key={row.role} className={cn(differs(row) && "font-medium text-destructive")}>{line(row)}</li>)}</ul>
  </section>;
}
