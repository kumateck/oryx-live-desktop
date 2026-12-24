import { useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useCashPositionQuery } from "../api/bank-api";
import { cashSchema, type CashAccount, type CashForecast } from "../lib/bank";
import { currencyName, ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { rightCell } from "./paged-table";

function Accounts({ accounts }: { accounts: CashAccount[] }) {
  return <div className="rounded-lg border bg-card"><Table aria-label="Bank accounts" className="table-fixed">
    <TableHeader><TableRow><TableHead className="w-[26%]">Account</TableHead><TableHead className="w-[17%] text-right">In the books</TableHead><TableHead className="w-[21%] text-right">Last bank statement</TableHead><TableHead className="w-[17%] text-right">Payments under way</TableHead><TableHead className="w-[19%] text-right">Left to use</TableHead></TableRow></TableHeader>
    <TableBody>{accounts.map((account) => { const money = (amount: number | null) => formatMoney(amount, account.currency.symbol); return <TableRow key={account.id}>
      <TableCell className="whitespace-normal break-words"><div className="font-medium">{account.name}</div><div className="text-xs text-muted-foreground">{account.reconciledTo ? `Agreed with the bank to ${ledgerDate(account.reconciledTo)}` : "Not agreed with the bank yet"}</div></TableCell>
      <TableCell>{rightCell(money(account.ledgerBalance))}</TableCell><TableCell>{rightCell(<><div>{money(account.statementBalance)}</div><div className="text-xs text-muted-foreground">{account.statementDate ? ledgerDate(account.statementDate) : "No statement yet"}</div></>)}</TableCell>
      <TableCell>{rightCell(account.paymentsUnderWay === null ? "No exchange rate" : money(account.paymentsUnderWay))}</TableCell><TableCell className="font-medium">{rightCell(<span className={account.available !== null && account.available < 0 ? "text-destructive" : undefined}>{money(account.available)}</span>)}</TableCell></TableRow>; })}</TableBody>
  </Table></div>;
}

function Weeks({ forecast }: { forecast: CashForecast }) {
  const name = currencyName(forecast.currency); const money = (amount: number) => amount ? formatMoney(amount) : "–"; const full = (amount: number) => formatMoney(amount, forecast.currency.symbol);
  const apart = [forecast.lateFromCustomers ? `${full(forecast.lateFromCustomers)} from customers is late and counted in the first week; they may pay later` : null, forecast.lateToSuppliers ? `${full(forecast.lateToSuppliers)} to suppliers is late and counted in the first week` : null,
    forecast.laterIn || forecast.laterOut ? `${full(forecast.laterIn)} in and ${full(forecast.laterOut)} out is due after these weeks` : null, forecast.notMatchedFromCustomers || forecast.notMatchedWithSuppliers ? `Money not matched yet is left out: ${full(forecast.notMatchedFromCustomers)} from customers, ${full(forecast.notMatchedWithSuppliers)} with suppliers` : null].filter(Boolean);
  return <section className="space-y-2"><h2 className="text-lg font-semibold">Next {forecast.weeks.length} weeks in {name}</h2><p className="text-sm text-muted-foreground">Starts with {full(forecast.balance)} in the books.{apart.length ? ` ${apart.join(". ")}.` : ""}</p>
    <div className="rounded-lg border bg-card"><Table aria-label={`Weeks in ${name}`} className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[20%]">Week from</TableHead><TableHead className="w-[20%] text-right">Due in</TableHead><TableHead className="w-[20%] text-right">In payments</TableHead><TableHead className="w-[20%] text-right">Due out</TableHead><TableHead className="w-[20%] text-right">Left at the end</TableHead></TableRow></TableHeader>
      <TableBody>{forecast.weeks.map((week) => <TableRow key={week.start}><TableCell>{ledgerDate(week.start)}</TableCell><TableCell>{rightCell(money(week.in))}</TableCell><TableCell>{rightCell(money(week.outInPayments))}</TableCell><TableCell>{rightCell(money(week.outDue))}</TableCell>
        <TableCell className="font-medium">{rightCell(<span className={week.closing < 0 ? "text-destructive" : undefined}>{week.closing < 0 ? `(${formatMoney(-week.closing)})` : formatMoney(week.closing)}</span>)}</TableCell></TableRow>)}</TableBody>
    </Table></div></section>;
}

function Cash({ company }: { company: LedgerCompany }) {
  const query = useCashPositionQuery({ ...ledgerAudit.cash, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? cashSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading || (query.isFetching && !query.currentData)) return <PageSkeleton />;
  if (query.error || !parsed?.success) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The cash position could not be read."} onRetry={() => void query.refetch()} />;
  const { accounts, currencies } = parsed.data;
  return <div className="min-h-0 flex-1 space-y-6 overflow-y-auto">
    {accounts.length ? <Accounts accounts={accounts} /> : <p className="text-sm text-muted-foreground">No bank account is approved yet.</p>}
    {currencies.map((forecast) => <Weeks key={forecast.currency.id} forecast={forecast} />)}
  </div>;
}

/** What is at the banks and what is due, from open bills and invoices only. */
export function CashPage() {
  return <LedgerFrame title="Cash position" description="What each bank account holds, what is already promised, and what falls due by week. Wages, loans and tax are not in it yet.">
    {(company) => <Cash key={company.id} company={company} />}
  </LedgerFrame>;
}
