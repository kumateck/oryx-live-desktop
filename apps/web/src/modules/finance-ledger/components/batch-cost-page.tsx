import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useBatchCostQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { traceAccess } from "../lib/access";
import { ledgerAudit, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { amountOf, batchCostSchema, batchPath, partLabel, placeLabel, unitCost, type BatchCost, type BatchLink } from "../lib/stock";
import { tracePath } from "../lib/trace";
import { BatchHistory } from "./batch-history";
import { PreviewBadge, ProblemNote } from "./ledger-frame";

const Figure = ({ label, value }: { label: string; value: string }) => <div className="min-w-0 rounded-lg border bg-card px-4 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words font-medium tabular-nums">{value}</dd></div>;

/** One side of the cost. Both sides add up to the same total. */
function CostTable({ title, rows, total, symbol }: { title: string; rows: readonly { key: string; name: string; quantity?: string; cost: number }[]; total: number; symbol: string | null }) {
  const quantities = rows.some((row) => row.quantity !== undefined);
  return <section aria-label={title} className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">{title}</h2><Table aria-label={title} className="table-fixed">
    <TableBody>{rows.map((row) => <TableRow key={row.key}><TableCell className="whitespace-normal break-words">{row.name}</TableCell>{quantities ? <TableCell className="w-[28%] text-right tabular-nums">{row.quantity}</TableCell> : null}<TableCell className="w-[32%] text-right tabular-nums">{statementAmount(row.cost, symbol)}</TableCell></TableRow>)}</TableBody>
    <TableFooter><TableRow><TableCell colSpan={quantities ? 2 : 1}>Total</TableCell><TableCell className="text-right tabular-nums">{statementAmount(total, symbol)}</TableCell></TableRow></TableFooter>
  </Table></section>;
}

function Links({ title, rows, company }: { title: string; rows: readonly BatchLink[]; company: LedgerCompany }) {
  return <section aria-label={title} className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">{title}</h2><Table aria-label={title} className="table-fixed">
    <TableHeader><TableRow><TableHead>Batch</TableHead><TableHead className="w-[28%] text-right">Used</TableHead><TableHead className="w-[32%] text-right">Cost</TableHead></TableRow></TableHeader>
    <TableBody>{rows.map((row) => <TableRow key={row.id}><TableCell className="whitespace-normal break-words"><Link className="underline" to={batchPath(row.id, company.id)}>{row.number}</Link><div className="text-xs text-muted-foreground">{row.item}</div></TableCell>
      <TableCell className="text-right tabular-nums">{amountOf(row.quantity, row.unit)}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(row.cost, company.ledgerCurrency.symbol)}</TableCell></TableRow>)}</TableBody></Table></section>;
}

function Cost({ batch, company }: { batch: BatchCost; company: LedgerCompany }) {
  const symbol = company.ledgerCurrency.symbol; const each = unitCost(batch);
  const used = batch.usedIn.reduce((sum, row) => ({ quantity: sum.quantity + row.quantity, cost: sum.cost + row.cost }), { quantity: 0, cost: 0 });
  const where = batch.places.map((row) => ({ key: String(row.place), name: placeLabel(row.place), quantity: row.quantity ? amountOf(row.quantity, batch.unit) : "", cost: row.cost }));
  return <>
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3"><Figure label={batch.produced ? "Made" : "Received"} value={batch.quantity ? amountOf(batch.quantity, batch.unit) : "Nothing yet"} /><Figure label="Actual cost" value={formatMoney(batch.cost, symbol)} />
      <Figure label={`Actual cost for 1 ${batch.unit}`} value={each === null || batch.inProgress ? "Known when the batch is completed" : `${symbol ?? ""} ${each.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`.trim()} /></dl>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <CostTable title="What it cost" rows={batch.parts.map((row) => ({ key: String(row.part), name: partLabel(row.part), cost: row.cost }))} total={batch.cost} symbol={symbol} />
      <CostTable title="Where that cost is now" rows={batch.usedIn.length ? [...where, { key: "used", name: "Used in batches", quantity: amountOf(used.quantity, batch.unit), cost: used.cost }] : where} total={batch.cost} symbol={symbol} />
      {batch.madeFrom.length ? <Links title="Made from" rows={batch.madeFrom} company={company} /> : null}
      {batch.usedIn.length ? <Links title="Used in" rows={batch.usedIn} company={company} /> : null}</div>
  </>;
}

function BatchDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const { allows } = useAccess();
  const query = useBatchCostQuery({ ...ledgerAudit.stock, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? batchCostSchema.safeParse(query.currentData) : null, [query.currentData]);
  const crumbs = [{ label: "Stock value", to: ledgerPath("stock-value", company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label="Loading batch" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Batch" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The batch could not be read."} onRetry={() => void query.refetch()} /></article>;
  const batch = parsed.data;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Batch ${batch.number}`} crumbs={[...crumbs, { label: batch.number }]} />
    <div className="flex flex-wrap items-center gap-2 text-sm">{batch.produced ? <Badge variant={batch.inProgress ? "secondary" : "default"}>{batch.inProgress ? "In production" : "Completed"}</Badge> : null}<PreviewBadge /><span className="break-words text-muted-foreground">{batch.item} · {company.legalName}</span>
      {allows(traceAccess) ? <Link className="underline" to={tracePath(batch.id, company.id)}>Trace this batch</Link> : null}</div>
    <Cost batch={batch} company={company} />
    <section aria-label="History" className="space-y-2"><h2 className="font-medium">History</h2><BatchHistory company={company} id={id} /></section>
  </article>;
}

/** What one batch really cost, from what, and where that cost is now. */
export function BatchCostPage() {
  const { id = "" } = useParams();
  const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading batch" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <BatchDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
