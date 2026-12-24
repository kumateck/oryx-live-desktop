import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MonthYearRangePicker } from "@/shared/date-pickers/month-year-range-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { useLabourCostQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { labourCostSchema, monthDays, readMonths, type LabourCost, type Months } from "../lib/payroll";
import { statementAmount } from "../lib/statements";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

function LabourTable({ cost, symbol }: { cost: LabourCost; symbol: string | null }) {
  const cell = (value: string) => <TableCell className="px-1.5 text-right tabular-nums">{value}</TableCell>;
  return <div className="min-h-0 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Labour cost" className="table-fixed">
    <TableHeader><TableRow><TableHead className="w-[24%]">Work centre</TableHead>{["Paid in payrolls", "Planned in the rates", "Hours in batches", "Taken by batches", "Paid for one hour"].map((name) => <TableHead key={name} className="px-1.5 text-right whitespace-normal">{name}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{cost.rows.map((row) => <TableRow key={row.workCentre ?? ""}><TableCell className="whitespace-normal break-words">{row.workCentre ?? "No work centre"}</TableCell>{cell(statementAmount(row.actual, symbol))}{cell(row.planned === null ? "–" : statementAmount(row.planned, symbol))}{cell(formatQuantityNumber(row.hours, "calculated"))}{cell(statementAmount(row.charged, symbol))}{cell(row.actualHourly === null ? "–" : statementAmount(row.actualHourly, symbol))}</TableRow>)}</TableBody>
    <TableFooter><TableRow><TableCell>Total</TableCell>{cell(statementAmount(cost.actual, symbol))}<TableCell colSpan={2} />{cell(statementAmount(cost.charged, symbol))}<TableCell /></TableRow></TableFooter>
  </Table></div>;
}

function Labour({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const months = readMonths(params, company); const days = monthDays(months); const symbol = company.ledgerCurrency.symbol;
  const query = useLabourCostQuery({ ...ledgerAudit.labourCost, companyId: company.id, ...days }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? labourCostSchema.safeParse(query.currentData) : null, [query.currentData]);
  const change = (next: Months | null) => { if (next) setParams({ company: company.id, from: next.from, to: next.to }, { replace: true }); };
  const problem = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The labour cost could not be read." : null;
  return <>
    <div className="flex items-center justify-end gap-2 text-sm"><span aria-hidden="true">Months</span><div className="w-56"><MonthYearRangePicker id="labour-months" label="Months" value={months} onChange={change} minMonth={company.firstDate.slice(0, 7)} maxMonth={company.lastDate.slice(0, 7)} /></div></div>
    {problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : !parsed?.success ? <Skeleton className="h-48 w-full" /> : <>
      {parsed.data.rows.length ? <LabourTable cost={parsed.data} symbol={symbol} /> : <p className="text-sm text-muted-foreground">No payroll went to production in these months, and no labour rate is approved.</p>}
      <p className="text-sm text-muted-foreground">On {ledgerDate(days.to)} the labour account holds {statementAmount(parsed.data.ledger, symbol)}: paid, and not in a batch or an expense yet.</p></>}
  </>;
}

/** What production labour really cost, beside what batches took at the approved rates. Information only. */
export function LabourCostPage() {
  return <LedgerFrame title="Labour cost" description="What payrolls cost in each work centre, beside what batches took at the approved rates. It changes no rate and no batch.">
    {(company) => <Labour key={company.id} company={company} />}
  </LedgerFrame>;
}
