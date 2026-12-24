import { useMemo } from "react";
import { cn } from "cn";
import { Link } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useLedgerBalanceSheetQuery, useLedgerProfitAndLossQuery } from "../api/ledger-api";
import { accountsAccess, movementsAccess } from "../lib/access";
import { ledgerAudit, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { movementsPath, statementAmount, statementDates, statementRow, statementSchema, type Statement, type StatementChoice, type StatementRow } from "../lib/statements";
import { ProblemNote } from "./ledger-frame";

/** An account's name, leading to the lines behind its figure for people who may read entries. */
export function AccountLink({ id, name, choice, company }: { id: string | null; name: string; choice: StatementChoice; company: LedgerCompany }) {
  const { allows } = useAccess();
  return id && allows(movementsAccess) ? <Link className="underline decoration-muted-foreground/50 underline-offset-2 hover:decoration-current" to={movementsPath(id, choice, company)}>{name}</Link> : name;
}

function StatementLine({ row, compared, choice, company }: { row: StatementRow; compared: boolean; choice: StatementChoice; company: LedgerCompany }) {
  const symbol = company.ledgerCurrency.symbol;
  if (row.kind === statementRow.heading) return <TableRow className="hover:bg-transparent"><TableHead scope="colgroup" colSpan={compared ? 4 : 3} className="pt-3 font-semibold text-foreground">{row.label}</TableHead></TableRow>;
  const account = row.kind === statementRow.account;
  return <TableRow className={cn(row.kind === statementRow.calculated && "border-y-2 bg-muted/60 font-bold", row.kind === statementRow.total && "border-t font-medium")}>
    <TableCell className="pl-6 text-muted-foreground tabular-nums">{row.number}</TableCell>
    <TableCell className={cn("whitespace-normal break-words", account && "pl-6")}>{account ? <AccountLink id={row.accountId} name={row.label} choice={choice} company={company} /> : row.label}</TableCell>
    <TableCell className="text-right tabular-nums">{statementAmount(row.amount, symbol)}</TableCell>
    {compared ? <TableCell className="text-right text-muted-foreground tabular-nums">{statementAmount(row.comparison, symbol)}</TableCell> : null}
  </TableRow>;
}

function NotPlaced({ statement, company }: { statement: Statement; company: LedgerCompany }) {
  const { allows } = useAccess();
  const one = statement.ungroupedAccounts === 1;
  if (!statement.ungroupedAccounts) return null;
  return <p role="status" className="text-sm text-amber-700 dark:text-amber-400">{one ? "1 account has" : `${statement.ungroupedAccounts} accounts have`} no place in the statements yet and {one ? "is" : "are"} shown as not placed.
    {allows(accountsAccess) ? <> <Link className="underline" to={ledgerPath("accounts", company.id)}>Open accounts</Link> to choose {one ? "it" : "them"}.</> : null}</p>;
}

function StatementTable({ statement, title, choice, company }: { statement: Statement; title: string; choice: StatementChoice; company: LedgerCompany }) {
  const compared = statement.compareTo !== null;
  return <div className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-full [&>[data-slot=table-container]]:overflow-y-auto">
    <Table aria-label={title} className="table-fixed">
      <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]"><TableRow><TableHead className="w-28 pl-6">Number</TableHead><TableHead>Account</TableHead>
        <TableHead className="w-56 text-right">{statementDates(statement.from, statement.to)}</TableHead>
        {statement.compareTo ? <TableHead className="w-56 text-right">{statementDates(statement.compareFrom, statement.compareTo)}</TableHead> : null}</TableRow></TableHeader>
      <TableBody>{statement.rows.map((row, index) => <StatementLine key={`${index}:${row.accountId ?? row.label}`} row={row} compared={compared} choice={choice} company={company} />)}</TableBody>
    </Table></div>;
}

/** The profit and loss or the balance sheet of the chosen dates. */
export function StatementResult({ company, choice, title }: { company: LedgerCompany; choice: StatementChoice; title: string }) {
  const sheet = choice.view === "balance-sheet"; const compare = choice.compare !== "none";
  const base = { ...ledgerAudit.statements, companyId: company.id };
  const profit = useLedgerProfitAndLossQuery({ ...base, from: choice.from, to: choice.to, ...(compare ? { compareFrom: choice.compareFrom, compareTo: choice.compareTo } : {}) }, { skip: sheet, refetchOnMountOrArgChange: true });
  const balance = useLedgerBalanceSheetQuery({ ...base, asOf: choice.to, ...(compare ? { compareAsOf: choice.compareTo } : {}) }, { skip: !sheet, refetchOnMountOrArgChange: true });
  const query = sheet ? balance : profit;
  const parsed = useMemo(() => query.currentData ? statementSchema.safeParse(query.currentData) : null, [query.currentData]);
  const problem = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The statement could not be read." : null;
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="min-h-0 flex-1 space-y-2 overflow-hidden rounded-lg border bg-card p-4">{Array.from({ length: 10 }, (_, index) => <Skeleton key={index} className="h-7 w-full" />)}</div>;
  return <><NotPlaced statement={parsed.data} company={company} /><StatementTable statement={parsed.data} title={title} choice={choice} company={company} /></>;
}
