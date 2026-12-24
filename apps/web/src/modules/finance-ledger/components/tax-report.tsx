import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useTaxReportQuery } from "../api/ledger-api";
import { currencyName, ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { taxReportSchema, type TaxChoice, type TaxReport } from "../lib/tax";
import { ProblemNote } from "./ledger-frame";
import { TaxTotalsTable } from "./tax-totals-table";

function Accounts({ report }: { report: TaxReport }) {
  const money = (amount: number) => <TableCell className="text-right tabular-nums">{statementAmount(amount, report.ledgerCurrency.symbol)}</TableCell>;
  return <Table aria-label="Tax accounts" className="table-fixed"><TableHeader><TableRow><TableHead>Account</TableHead><TableHead className="w-36 text-right">Documents</TableHead><TableHead className="w-44 text-right">Returns and payments</TableHead><TableHead className="w-36 text-right">Without a code</TableHead><TableHead className="w-36 text-right">In the ledger</TableHead><TableHead className="w-24">Check</TableHead></TableRow></TableHeader>
    <TableBody>{report.accounts.map((item) => <TableRow key={item.accountId}><TableCell className="whitespace-normal break-words">{item.number} {item.name}</TableCell>{money(item.taxLines)}{money(item.settled)}{money(item.byHand)}{money(item.ledger)}
      <TableCell>{item.agrees ? <Badge variant="outline">Agrees</Badge> : <Badge variant="destructive">Differs</Badge>}</TableCell></TableRow>)}</TableBody></Table>;
}

/** Each tax account beside what it is made of, and the totals of the documents. */
export function TaxReportView({ company, choice }: { company: LedgerCompany; choice: TaxChoice }) {
  const query = useTaxReportQuery({ ...ledgerAudit.tax, companyId: company.id, from: choice.from, asOf: choice.to }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? taxReportSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The tax report could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.success) return <div role="status" aria-label="Loading the tax report" className="space-y-2">{Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="h-8 w-full" />)}</div>;
  const report = parsed.data; const wrong = report.accounts.filter((item) => !item.agrees).length;
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <section className="space-y-1 rounded-lg border bg-card p-3"><h2 className="text-sm font-semibold">Tax accounts on {ledgerDate(choice.to)}</h2><p className="text-xs text-muted-foreground">In {currencyName(report.ledgerCurrency)}. An amount in brackets is owed.</p>
      {wrong ? <p role="alert" className="text-sm text-destructive">{wrong === 1 ? "1 account differs" : `${wrong} accounts differ`} from the ledger. Tell the people who support ORYX.</p> : null}<Accounts report={report} /></section>
    <section className="space-y-1 rounded-lg border bg-card p-3"><h2 className="text-sm font-semibold">Documents from {ledgerDate(choice.from)} to {ledgerDate(choice.to)}</h2><p className="text-xs text-muted-foreground">{report.taxCurrency ? `In ${currencyName(report.taxCurrency)}.` : "No tax currency is chosen."}</p>
      {report.salesWithoutCode ? <p role="status" className="text-sm text-amber-700 dark:text-amber-400">{statementAmount(report.salesWithoutCode, report.ledgerCurrency.symbol)} of {statementAmount(report.salesInLedger, report.ledgerCurrency.symbol)} sales have no tax code.</p> : null}
      <TaxTotalsTable totals={report.totals} symbol={report.taxCurrency?.symbol ?? null} label="Tax of the documents" /></section></div>;
}
