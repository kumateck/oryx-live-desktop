import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useTraceQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { recallAccess } from "../lib/access";
import { ledgerAudit, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { amountOf } from "../lib/stock";
import { recallPath, traceKind, traceSchema, type Trace } from "../lib/trace";
import { PreviewBadge, ProblemNote } from "./ledger-frame";
import { Batches, Bills, Entries, Sales } from "./trace-parts";
import { Figure } from "./trace-tables";

/** The figures that answer the question a trace is opened for. */
function Summary({ trace, company }: { trace: Trace; company: LedgerCompany }) {
  const symbol = company.ledgerCurrency.symbol; const own = [...trace.batches, ...trace.materials].find((batch) => batch.id === trace.id);
  if (own) return <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Figure label="Item" value={own.item} /><Figure label={trace.batches.includes(own) ? "Made" : "Received"} value={own.quantity ? amountOf(own.quantity, own.unit) : "Nothing yet"} />
    <Figure label="Actual cost" value={statementAmount(own.cost, symbol)} /><Figure label="Invoices it is on" value={trace.sales.length.toLocaleString("en-US")} /></dl>;
  const sale = trace.kind === traceKind.sale ? trace.sales[0] : undefined;
  if (sale) return <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Figure label="Customer" value={sale.party ?? "Not named"} /><Figure label="Sales" value={statementAmount(sale.sales, symbol)} /><Figure label="Actual cost" value={statementAmount(sale.cost, symbol)} note="With bills that came later" />
    <Figure label="Still owed" value={sale.owed === null ? "–" : statementAmount(sale.owed, symbol)} /></dl>;
  return trace.kind === traceKind.sale ? <p role="status" className="text-sm font-medium">This sale was reversed, so no goods are counted as sold on it.</p> : null;
}

function Chain({ id, company }: { id: string; company: LedgerCompany }) {
  const { allows } = useAccess();
  const query = useTraceQuery({ ...ledgerAudit.trace, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? traceSchema.safeParse(query.currentData) : null, [query.currentData]);
  const crumbs = [{ label: "Trace goods", to: ledgerPath("trace", company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label="Loading trace" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Trace" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The trace could not be read."} onRetry={() => void query.refetch()} /></article>;
  const trace = parsed.data; const kind = trace.kind === traceKind.sale ? "Invoice" : trace.kind === traceKind.batch ? "Batch" : "Document";
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`${kind} ${trace.number}`} crumbs={[...crumbs, { label: trace.number }]} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><PreviewBadge /><span className="break-words text-muted-foreground">{trace.name ? `${trace.name} · ` : ""}{company.legalName}</span>
      {trace.kind === traceKind.batch && allows(recallAccess) ? <Link className="underline" to={recallPath(trace.id, company.id)}>What a recall is worth</Link> : null}</div>
    <Summary trace={trace} company={company} />
    <Sales trace={trace} company={company} />
    <Batches trace={trace} company={company} />
    <Bills trace={trace} company={company} />
    <Entries trace={trace} company={company} />
  </article>;
}

/** The whole chain on one page: customer, batch, material, supplier and entries. */
export function TraceDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading trace" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <Chain key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
