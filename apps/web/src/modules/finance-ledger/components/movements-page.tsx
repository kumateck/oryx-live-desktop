import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useLedgerMovementsQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { comparisonAccess, statementsAccess } from "../lib/access";
import { comparisonPath } from "../lib/budgets";
import { factTypeLabel } from "../lib/facts";
import { dateText, dayInBooks, entryPath, ledgerAudit, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { addressDay, movementsSchema, statementAmount, statementDates, statementPath, type Movement } from "../lib/statements";
import { PreviewBadge, ProblemNote } from "./ledger-frame";

const column = dataTableColumns<Movement>();

const Figure = ({ label, value }: { label: string; value: string }) => <div className="min-w-0 rounded-lg border bg-card px-4 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words font-medium tabular-nums">{value}</dd></div>;

function Movements({ id, company }: { id: string; company: LedgerCompany }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const from = addressDay(params.get("from")); const to = addressDay(params.get("to")) ?? dateText(dayInBooks(company));
  const budget = params.get("budget") === "1"; const centre = params.get("centre");
  const table = useServerTable({ pageSize: 20, resetKey: `${from ?? ""}|${to}|${centre ?? ""}` });
  const query = useLedgerMovementsQuery({ ...ledgerAudit.entries, companyId: company.id, id, ...(from ? { from } : {}), to, ...(budget ? { withoutYearTransfer: true } : {}), ...(centre === "none" ? { withoutCostCentre: true } : centre ? { costCentreId: centre } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  // The last answer stays while the next page loads, so the heading and the figures do not flicker.
  const parsed = useMemo(() => query.data ? movementsSchema.safeParse(query.data) : null, [query.data]);
  const answer = parsed?.success ? parsed.data : null;
  const symbol = company.ledgerCurrency.symbol;
  const columns = useMemo(() => {
    const money = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("date", { header: "Date", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor("entryNumber", { header: "Entry", size: 75, cell: ({ row }) => <Link className="underline" to={entryPath(row.original.entryId, company.id)}>Entry {row.original.entryNumber}</Link> }),
      column.accessor("reason", { header: "What it is for", size: 225, cell: ({ row: { original: line } }) => <div className="whitespace-normal break-words"><div>{line.reason}</div>{line.note ? <div className="text-xs text-muted-foreground">{line.note}</div> : null}</div> }),
      column.accessor((row) => row.sourceReference ?? "", { id: "source", header: "Source", size: 130, cell: ({ row: { original: line } }) => line.sourceType === null ? "–" : <div className="whitespace-normal break-words"><div>{factTypeLabel(line.sourceType)}</div><div className="text-xs text-muted-foreground">{line.sourceReference}</div></div> }),
      column.accessor("debit", { header: () => money("Debit"), size: 110, cell: ({ row }) => money(row.original.debit ? formatMoney(row.original.debit, symbol) : "") }),
      column.accessor("credit", { header: () => money("Credit"), size: 110, cell: ({ row }) => money(row.original.credit ? formatMoney(row.original.credit, symbol) : "") }),
      column.accessor("balance", { header: () => money("Balance"), size: 125, cell: ({ row }) => money(statementAmount(row.original.balance, symbol)) }),
    ]);
  }, [company.id, symbol]);
  if (!answer && query.isLoading) return <DetailPageSkeleton label="Loading account" />;
  const problem = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The lines of this account could not be read." : null;
  const back = budget ? comparisonPath(company.id) : statementPath(params, company.id, answer?.account.type ?? 0);
  const title = answer ? `${answer.account.number} ${answer.account.name}` : "Account";
  const rows = answer?.data ?? []; const meta = pageMeta(query.data, table, rows.length);
  return <section className="page-fill">
    <PageHeader title={title} crumbs={[{ label: title }]}
      actions={<PermissionGuard require={budget ? comparisonAccess : statementsAccess}><Button size="sm" variant="outline" asChild><Link to={back}><ArrowLeft />{budget ? "Back to budget and actual" : "Back to the statement"}</Link></Button></PermissionGuard>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><PreviewBadge /><span className="text-muted-foreground">{company.legalName} · {from ? statementDates(from, to) : `up to ${ledgerDate(to)}`}{centre === "none" ? " · Lines without a cost centre" : centre ? " · One cost centre" : ""} · Brackets mean a credit balance.</span></div>
    {problem && !answer ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : null}
    {answer ? <><dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Figure label="Opening balance" value={statementAmount(answer.opening, symbol)} /><Figure label="Debit" value={formatMoney(answer.debit, symbol)} /><Figure label="Credit" value={formatMoney(answer.credit, symbol)} /><Figure label="Closing balance" value={statementAmount(answer.closing, symbol)} /></dl>
      <ServerDataTable label="Movements" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
        loading={false} refreshing={query.isFetching} onRetry={() => void query.refetch()} error={problem} onRowOpen={(row) => void navigate(entryPath(row.entryId, company.id))} emptyTitle="Nothing posted on this account between these days" /></> : null}
  </section>;
}

/** Every posted line behind one account's figure, each leading to its entry. */
export function MovementsPage() {
  const { id = "" } = useParams();
  const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading account" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <Movements key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
