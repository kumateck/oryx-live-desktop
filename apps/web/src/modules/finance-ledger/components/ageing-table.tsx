import { useMemo } from "react";
import { cn } from "cn";
import { Link } from "react-router";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useAgeing } from "../hooks/use-open-items";
import { movementsAccess } from "../lib/access";
import { ledgerDate, ledgerRoot, type LedgerCompany } from "../lib/ledger";
import { ageingColumns, ageingSchema, itemParams, notNamed, type Ageing, type ItemChoice } from "../lib/open-items";
import { statementAmount } from "../lib/statements";
import { ProblemNote } from "./ledger-frame";

/** The items beside the balance of the same account in the ledger, on the same day. */
function Proof({ ageing, choice, company }: { ageing: Ageing; choice: ItemChoice; company: LedgerCompany }) {
  const { allows } = useAccess(); const symbol = company.ledgerCurrency.symbol;
  if (!ageing.controls.length) return <p className="text-sm text-muted-foreground">No account is used for this yet. Choose one on the accounts page.</p>;
  return <div role="status" className="space-y-1 text-sm">{ageing.controls.map((control) => {
    const name = `${control.number} ${control.name}`; const agrees = control.items === control.ledger;
    const link = allows(movementsAccess) ? <Link className="underline" to={`${ledgerRoot}/accounts/${encodeURIComponent(control.accountId)}/movements?${new URLSearchParams({ company: company.id, to: choice.asOf }).toString()}`}>{name}</Link> : name;
    return <p key={control.accountId} className={agrees ? "text-muted-foreground" : "font-medium text-destructive"}>{agrees ? "Agrees with the ledger:" : "Does not agree with the ledger:"} {link} {statementAmount(control.ledger, symbol)}{agrees ? "" : `, but the items add up to ${statementAmount(control.items, symbol)}. Tell your administrator.`}</p>;
  })}</div>;
}

/** What is open on a day, by name and by how late it is. A name leads to its items. */
export function AgeingTable({ company, choice }: { company: LedgerCompany; choice: ItemChoice }) {
  const query = useAgeing(company, choice);
  const parsed = useMemo(() => query.currentData ? ageingSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The open items could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading open items" className="space-y-2">{Array.from({ length: 6 }, (_, row) => <Skeleton key={row} className="h-8 w-full" />)}</div>;
  const ageing = parsed.data;
  // The page says the currency once, so long amounts fit. A cell without an amount stays empty, so what is late stands out.
  const cells = (row: Ageing["total"], all: boolean) => ageingColumns.map(([key]) => <TableCell key={key} className={cn("px-1.5 text-right text-xs tabular-nums", key === "total" && "font-medium")}>{row[key] || all || key === "total" ? statementAmount(row[key], null) : ""}</TableCell>);
  return <><Proof ageing={ageing} choice={choice} company={company} />
    {ageing.rows.length ? <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-card"><Table aria-label={choice.view.owed} className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[20%]">{choice.view.label === "Customers" ? "Customer" : "Supplier"}</TableHead>{ageingColumns.map(([key, label]) => <TableHead key={key} className="px-1.5 text-right whitespace-normal">{label}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{ageing.rows.map((row) => <TableRow key={row.partyId ?? notNamed}><TableCell className="break-words whitespace-normal"><Link className="underline decoration-muted-foreground/50 underline-offset-2 hover:decoration-current" to={`?${itemParams({ ...choice, party: row.partyId ?? notNamed }, company.id).toString()}`}>{row.name}</Link></TableCell>{cells(row, false)}</TableRow>)}</TableBody>
      <TableFooter><TableRow><TableCell>Total</TableCell>{cells(ageing.total, true)}</TableRow></TableFooter>
    </Table></div> : <p className="text-sm text-muted-foreground">Nothing is open on {ledgerDate(choice.asOf)}.</p>}</>;
}
