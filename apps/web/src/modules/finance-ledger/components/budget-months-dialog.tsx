import { Link } from "react-router";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { useBudgetMonthsQuery, useOwnBudgetMonthsQuery } from "../api/budget-api";
import { useRead } from "../hooks/use-read";
import { movementsAccess } from "../lib/access";
import { monthEntriesPath, monthNames, monthsSchema, signed, type BudgetMonth, type ComparisonChoice } from "../lib/budgets";
import { currencyName, ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { RowsSkeleton } from "./figures";
import { ProblemNote } from "./ledger-frame";

/** What the figures are for: an account, and one cost centre, those without one (null), or all of it (undefined). */
export interface MonthsOf { accountId: string; name: string; centre?: string | null; place: string }
const right = "text-right tabular-nums";

/** One account month by month. What was posted leads to its entries for people who may read them. */
export function BudgetMonthsDialog({ company, choice, of, onClose }: { company: LedgerCompany; choice: ComparisonChoice; of: MonthsOf; onClose: () => void }) {
  const { allows } = useAccess(); const centre = of.centre === undefined ? choice.centre : of.centre;
  const request = { ...ledgerAudit.budgets, companyId: company.id, year: choice.year, accountId: of.accountId, ...(centre ? { costCentreId: centre } : {}) };
  const all = useBudgetMonthsQuery({ ...request, ...(of.centre === null ? { withoutCostCentre: true } : {}) }, { skip: choice.own, refetchOnMountOrArgChange: true }); const own = useOwnBudgetMonthsQuery(request, { skip: !choice.own, refetchOnMountOrArgChange: true });
  const query = choice.own ? own : all; const { data, problem } = useRead(query, monthsSchema, "The months could not be read.");
  // A manager's own figures join several cost centres, and entries are read for one at a time.
  const opens = allows(movementsAccess) && (!choice.own || Boolean(centre));
  const names = data?.months[0] ? monthNames(data.months[0].from) : [];
  const cells = (month: BudgetMonth, linked: boolean) => <><TableCell className={right}>{signed(month.budget, null)}</TableCell>
    <TableCell className={right}>{linked && opens && month.actual ? <Link className="underline" to={monthEntriesPath(of.accountId, month, company.id, of.centre === null ? null : centre ?? undefined)}>{signed(month.actual, null)}</Link> : signed(month.actual, null)}</TableCell>
    <TableCell className={right}>{signed(month.committed, null)}</TableCell><TableCell className={right}>{signed(month.difference, null)}</TableCell><TableCell className={right}>{month.forecast === null ? "–" : signed(month.forecast, null)}</TableCell></>;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-4xl"><DialogHeader><DialogTitle>{of.name}</DialogTitle><DialogDescription>{of.place}, financial year {choice.year}, in {currencyName(company.ledgerCurrency)}. A difference in brackets is worse than planned.</DialogDescription></DialogHeader>
    <DialogBody>{problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : !data ? <RowsSkeleton label="Loading months" rows={12} />
      : <Table aria-label="Month by month"><TableHeader><TableRow><TableHead>Month</TableHead>{["Budget", "Posted", "Held", "Difference", "Forecast"].map((label) => <TableHead key={label} className="text-right">{label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{data.months.map((month, index) => <TableRow key={month.from}><TableCell>{names[index]}</TableCell>{cells(month, true)}</TableRow>)}<TableRow className="border-t-2 font-medium"><TableCell>Year</TableCell>{cells(data.total, false)}</TableRow></TableBody></Table>}</DialogBody></DialogContent></Dialog>;
}
