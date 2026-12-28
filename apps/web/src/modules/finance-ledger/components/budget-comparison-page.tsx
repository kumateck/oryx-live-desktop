import { Fragment, useState } from "react";
import { cn } from "cn";
import { Link, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { useBudgetComparisonQuery, useOwnBudgetComparisonQuery } from "../api/budget-api";
import { useCostCentres } from "../hooks/use-cost-centres";
import { useRead } from "../hooks/use-read";
import { budgetPath, budgetYears, comparisonParams, comparisonSchema, monthNames, readComparison, signed, type ComparisonCentre, type ComparisonChoice, type ComparisonRow } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementRow } from "../lib/statements";
import { BudgetMonthsDialog, type MonthsOf } from "./budget-months-dialog";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

const heads = ["Budget", "Posted", "Held", "Difference", "Budget, year", "Forecast, year"];
type Change = (next: Partial<ComparisonChoice>) => void;

function Choices({ company, choice, both, months, onChange }: { company: LedgerCompany; choice: ComparisonChoice; both: boolean; months: readonly string[]; onChange: Change }) {
  const centres = useCostCentres(company); const picked = centres.find((item) => item.value === choice.centre) ?? null;
  const pick = (label: string, value: number, options: readonly (readonly [number, string])[], change: (value: number) => void, className: string) => <Select value={String(value)} onValueChange={(next) => change(Number(next))}>
    <SelectTrigger size="sm" aria-label={label} className={className}><SelectValue /></SelectTrigger><SelectContent>{options.map(([option, name]) => <SelectItem key={option} value={String(option)}>{name}</SelectItem>)}</SelectContent></Select>;
  const names = months.map((name, index) => [index + 1, name] as const);
  return <div className="flex flex-wrap items-center gap-2 text-sm">
    {pick("Financial year", choice.year, budgetYears(company).map((year) => [year, String(year)] as const), (year) => onChange({ year }), "w-24")}
    {pick("First month", choice.from, names, (from) => onChange({ from, to: Math.max(from, choice.to) }), "w-32")}<span>to</span>{pick("Last month", choice.to, names, (to) => onChange({ to, from: Math.min(to, choice.from) }), "w-32")}
    {centres.length ? <SearchableSelect label="Cost centre" size="sm" className="w-56" placeholder={choice.own ? "All my cost centres" : "Whole company"} emptyMessage="No cost centre matches" options={centres} value={picked} onChange={(option) => onChange({ centre: option?.value ?? null })} /> : null}
    <Button size="sm" variant={choice.split ? "default" : "outline"} aria-pressed={choice.split} onClick={() => onChange({ split: !choice.split })}>By cost centre</Button>
    {both ? <Button size="sm" variant={choice.own ? "default" : "outline"} aria-pressed={choice.own} onClick={() => onChange({ own: !choice.own, centre: null })}>Only mine</Button> : null}
  </div>;
}

/** Without the currency sign, which stands above the table: six amounts beside each other need the room. */
function Amounts({ row }: { row: ComparisonRow | ComparisonCentre }) {
  return <>{[row.budget, row.actual, row.committed, row.difference, row.yearBudget, row.yearForecast].map((amount, index) => <TableCell key={heads[index]} className={cn("text-right align-top tabular-nums", index === 3 && row.difference < 0 && "text-destructive")}>
    {amount === null ? "–" : signed(amount, null)}{index === 0 && row.original !== row.budget ? <div className="text-xs whitespace-normal text-muted-foreground">First {signed(row.original, null)}</div> : null}</TableCell>)}</>;
}

function Rows({ rows, choice, onOpen }: { rows: readonly ComparisonRow[]; choice: ComparisonChoice; onOpen: (of: MonthsOf) => void }) {
  return <TableBody>{rows.map((row, index) => {
    if (row.kind === statementRow.heading) return <TableRow key={`${index}:${row.label}`} className="hover:bg-transparent"><TableHead scope="colgroup" colSpan={7} className="pt-3 font-semibold text-foreground">{row.label}</TableHead></TableRow>;
    const { accountId } = row; const name = [row.number, row.label].filter(Boolean).join(" ");
    return <Fragment key={`${index}:${accountId ?? row.label}`}><TableRow className={cn(row.kind === statementRow.calculated && "border-y-2 bg-muted/60 font-bold", row.kind === statementRow.total && "border-t font-medium")}>
      <TableCell className="align-top whitespace-normal break-words">{accountId ? <button type="button" className="text-left underline decoration-muted-foreground/50 underline-offset-2 hover:decoration-current" onClick={() => onOpen({ accountId, name, place: choice.own ? "My cost centres" : "All cost centres" })}>{name}</button> : name}
        {row.notBudgeted && accountId ? <Badge variant="outline" className="ml-2">Not in the budget</Badge> : null}</TableCell><Amounts row={row} /></TableRow>
      {choice.split && accountId ? row.centres.map((centre) => <TableRow key={centre.costCentreId ?? "none"} className="text-muted-foreground"><TableCell className="pl-8 align-top whitespace-normal break-words"><button type="button" className="text-left underline decoration-muted-foreground/50 underline-offset-2" onClick={() => onOpen({ accountId, name, centre: centre.costCentreId, place: centre.label })}>{centre.label}</button></TableCell><Amounts row={centre} /></TableRow>) : null}</Fragment>;
  })}</TableBody>;
}

function Comparison({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const [params, setParams] = useSearchParams(); const [open, setOpen] = useState<MonthsOf | null>(null); const [mayAll, mayOwn] = [has(ledgerKeys.viewBudgets), has(ledgerKeys.viewOwnBudget)];
  const choice = readComparison(params, company, mayAll, mayOwn); const change: Change = (next) => setParams(comparisonParams({ ...choice, ...next }, company.id), { replace: true });
  const request = { ...ledgerAudit.budgets, companyId: company.id, year: choice.year, fromMonth: choice.from, toMonth: choice.to, ...(choice.centre ? { costCentreId: choice.centre } : {}) };
  const all = useBudgetComparisonQuery(request, { skip: choice.own, refetchOnMountOrArgChange: true }); const own = useOwnBudgetComparisonQuery(request, { skip: !choice.own, refetchOnMountOrArgChange: true });
  const query = choice.own ? own : all; const { data, problem } = useRead(query, comparisonSchema, "The comparison could not be read.");
  const months = monthNames(data?.startDate ?? `${choice.year}${company.firstDate.slice(4, 10)}`);
  const versions = data ? [["Budget", data.current], ["Forecast", data.forecast]] as const : [];
  return <><Choices company={company} choice={choice} both={mayAll && mayOwn} months={months} onChange={change} />
    {problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : !data ? <RowsSkeleton label="Loading comparison" rows={9} /> : <>
      <p className="text-sm text-muted-foreground">{data.current ? null : `No budget is approved for ${choice.year}. `}{versions.map(([label, version]) => version ? <span key={label} className="mr-3">{label}: {mayAll ? <Link className="underline" to={budgetPath(version.id, company.id)}>version {version.number}, {version.name}</Link> : `version ${version.number}, ${version.name ?? ""}`}</span> : null)}
        {choice.own && data.costCentres.length ? `For ${data.costCentres.join(", ")}. ` : null}A difference in brackets is worse than planned.</p>
      <div className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-full [&>[data-slot=table-container]]:overflow-y-auto"><Table aria-label="Budget and posted" className="table-fixed">
        <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]"><TableRow><TableHead>Account</TableHead>{heads.map((label) => <TableHead key={label} className="w-[12.5%] text-right">{label}</TableHead>)}</TableRow></TableHeader>
        <Rows rows={data.rows} choice={choice} onOpen={setOpen} /></Table></div></>}
    {open ? <BudgetMonthsDialog company={company} choice={choice} of={open} onClose={() => setOpen(null)} /> : null}</>;
}

/** Budget beside what was really posted, for the company, one cost centre, or those a manager answers for. */
export function BudgetComparisonPage() {
  return <LedgerFrame title="Budget and actual" description="What was planned beside what is posted in the books, and what is held for requests and orders. Choose an account to see its months.">{(company) => <Comparison key={company.id} company={company} />}</LedgerFrame>;
}
