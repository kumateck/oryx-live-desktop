import { useSearchParams } from "react-router";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLeaseDisclosureQuery } from "../api/ledger-api";
import { useRead } from "../hooks/use-read";
import { bandLabel, disclosureSchema } from "../lib/leases";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { addressDay, statementAmount, yearStart } from "../lib/statements";
import { DayChoice } from "./day-choice";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

const right = "text-right tabular-nums";
function Amounts({ label, rows, total }: { label: string; rows: readonly (readonly [string, number])[]; total?: readonly [string, number] }) {
  return <section aria-label={label} className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">{label}</h2><Table aria-label={label} className="table-fixed"><TableHeader className="sr-only"><TableRow><TableHead className="w-[65%]">What</TableHead><TableHead>Amount</TableHead></TableRow></TableHeader>
    <TableBody>{rows.map(([name, amount]) => <TableRow key={name}><TableCell className="w-[65%] whitespace-normal break-words">{name}</TableCell><TableCell className={right}>{statementAmount(amount, null)}</TableCell></TableRow>)}</TableBody>{total ? <TableFooter><TableRow><TableCell>{total[0]}</TableCell><TableCell className={right}>{statementAmount(total[1], null)}</TableCell></TableRow></TableFooter> : null}</Table></section>;
}

function Report({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const to = addressDay(params.get("to")) ?? dateText(dayInBooks(company)); const asked = addressDay(params.get("from")) ?? yearStart(company, to); const from = asked <= to ? asked : yearStart(company, to);
  const change = (next: { from?: string; to?: string }) => setParams({ company: company.id, from, to, ...next }, { replace: true });
  const query = useLeaseDisclosureQuery({ ...ledgerAudit.leaseReport, companyId: company.id, from, to }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, disclosureSchema, "The report could not be read.");
  return <><div className="flex flex-wrap items-end gap-3"><DayChoice id="lease-from" label="From" value={from} last={to} company={company} onChange={(day) => change({ from: day })} /><DayChoice id="lease-to" label="To" value={to} company={company} onChange={(day) => change({ to: day })} />{data ? <p className="pb-2 text-sm text-muted-foreground">In {currencyName(data.currency)}</p> : null}</div>
    {problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : !data ? <RowsSkeleton label="Loading the report" rows={10} /> : <div className="grid min-h-0 items-start gap-4 overflow-y-auto lg:grid-cols-2">
      <Amounts label="In the income statement" rows={[["Depreciation of leased assets", data.depreciation], ["Interest on lease debts", data.interest], ["Rent of short leases", data.shortTermRent], ["Rent of things of low value", data.lowValueRent], ["Exchange differences, a loss above zero", data.exchange], ["Gains and losses on changed and ended leases", data.gainsAndLosses]]} />
      <Amounts label={`Debt on ${ledgerDate(data.to)}`} rows={[["Due within twelve months", data.dueWithinAYear], ["Due later", data.dueLater]]} total={["Lease debts", data.liability]} />
      <Amounts label={`Right-of-use assets on ${ledgerDate(data.to)}`} rows={[...data.classes.map((row) => [row.class ?? "No class", row.value] as const), ["Added in the period", data.assetsAdded]]} total={["In the books", data.assetValue]} />
      <section className="space-y-2"><Amounts label="Payments still to come, before interest" rows={data.maturity.map((row) => [bandLabel(row.band), row.amount] as const)} total={["Together", data.maturity.reduce((sum, row) => sum + row.amount, 0)]} />{data.problem ? <p role="alert" className="text-sm text-destructive">{data.problem}</p> : null}</section>
      <Amounts label="Cash" rows={[["Paid for leases in the period", data.cashPaid]]} /></div>}</>;
}

/** The figures about leases that the yearly accounts have to show. */
export function LeaseReportPage() {
  return <LedgerFrame title="Lease report" description="What the lease standard asks a company to show in its yearly accounts." keepView>{(company) => <Report key={company.id} company={company} />}</LedgerFrame>;
}
