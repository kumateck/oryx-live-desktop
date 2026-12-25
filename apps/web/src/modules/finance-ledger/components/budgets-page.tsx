import { useMemo, useState } from "react";
import { ArrowRightLeft, Plus, TrendingUp } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownButton } from "@/shared/actions";
import { formatDate } from "@/shared/format/dates";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { useBudgetsQuery } from "../api/budget-api";
import { budgetPath, budgetRowSchema, budgetStatus, budgetStatusLabel, budgetYears, kindLabel, monthNames, signed, thisYear, type BudgetRow } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { MoveBudgetDialog, NewBudgetDialog, NewForecastDialog } from "./budget-dialogs";
import { LedgerFrame } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<BudgetRow>();

export function BudgetStatusBadge({ budget }: { budget: Pick<BudgetRow, "status" | "isCurrent"> }) {
  return <span className="flex flex-wrap gap-1"><Badge variant={budget.status === budgetStatus.approved ? "default" : budget.status === budgetStatus.rejected ? "destructive" : "secondary"}>{budgetStatusLabel(budget.status)}</Badge>{budget.isCurrent ? <Badge variant="outline">Counts now</Badge> : null}</span>;
}

/** The financial year on show, from the address. */
function useYear(company: LedgerCompany) {
  const [params, setParams] = useSearchParams(); const years = budgetYears(company); const asked = Number(params.get("year")); const year = years.find((item) => item === asked) ?? thisYear(company);
  return { years, year, setYear: (value: string) => setParams({ company: company.id, year: value }) };
}

function BudgetsTable({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const { years, year, setYear } = useYear(company); const symbol = company.ledgerCurrency.symbol; const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${year}` });
  const query = useBudgetsQuery({ ...ledgerAudit.budgets, companyId: company.id, year, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: "Version", size: 70 }),
    column.accessor("name", { header: "Name", size: 235, cell: ({ row: { original: budget } }) => twoLines(budget.name, [kindLabel(budget.kind), budget.reason].filter(Boolean).join(" · ")) }),
    column.accessor("status", { header: "Status", size: 145, cell: ({ row }) => <BudgetStatusBadge budget={row.original} /> }),
    column.accessor("income", { header: rightHead("Income"), size: 125, cell: ({ row }) => rightCell(signed(row.original.income, symbol)) }),
    column.accessor("costs", { header: rightHead("Costs"), size: 125, cell: ({ row }) => rightCell(signed(row.original.costs, symbol)) }),
    column.accessor("createdAt", { header: "Prepared and decided", size: 180, cell: ({ row: { original: budget } }) => twoLines(`${formatDate(budget.createdAt) ?? "–"}, ${budget.createdBy ?? "–"}`, budget.decidedAt ? `${budgetStatusLabel(budget.status)} ${formatDate(budget.decidedAt) ?? ""}, ${budget.decidedBy ?? "–"}` : null) }),
  ]), [symbol]);
  return <><div className="flex items-center gap-2 text-sm"><span>Financial year</span><Select value={String(year)} onValueChange={setYear}><SelectTrigger size="sm" aria-label="Financial year" className="w-28"><SelectValue /></SelectTrigger>
    <SelectContent>{years.map((item) => <SelectItem key={item} value={String(item)}>{item}</SelectItem>)}</SelectContent></Select></div>
    <PagedTable label="Budgets" query={query} schema={budgetRowSchema} table={table} columns={columns} unread="The budgets could not be read." empty={`No budget for ${year} yet`} onRowOpen={(row) => void navigate(budgetPath(row.id, company.id))} /></>;
}

function BudgetActions({ company }: { company: LedgerCompany }) {
  const { year } = useYear(company); const [open, setOpen] = useState<"budget" | "forecast" | "move" | null>(null); const onClose = () => setOpen(null);
  const start = company.periods.find((period) => period.year === year)?.startDate ?? `${year}${company.firstDate.slice(4, 10)}`;
  return <><DropdownButton label="New" icon={Plus} variant="default" items={[
    { id: "budget", label: "Budget or revision", icon: Plus, require: ledgerKeys.createBudget, onSelect: () => setOpen("budget") }, { id: "forecast", label: "Forecast", icon: TrendingUp, require: ledgerKeys.createForecast, onSelect: () => setOpen("forecast") },
    { id: "move", label: "Move budget", icon: ArrowRightLeft, require: ledgerKeys.createMove, onSelect: () => setOpen("move") }]} />
    {open === "budget" ? <NewBudgetDialog company={company} year={year} onClose={onClose} /> : open === "forecast" ? <NewForecastDialog company={company} year={year} onClose={onClose} /> : open === "move" ? <MoveBudgetDialog company={company} year={year} months={monthNames(start)} onClose={onClose} /> : null}</>;
}

/** Every version of a year: the first budget, its revisions and moves, and the forecasts. */
export function BudgetsPage() {
  return <LedgerFrame title="Budgets" description="What each account is planned to bring in or cost, month by month. An approved version never changes; a change is a new version with a reason." action={(company) => <BudgetActions key={company.id} company={company} />}>
    {(company) => <BudgetsTable key={company.id} company={company} />}</LedgerFrame>;
}
