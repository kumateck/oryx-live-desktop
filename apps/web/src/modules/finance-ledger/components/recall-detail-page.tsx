import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useRecallQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { dateText, ledgerAudit, ledgerPath, localDay, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { amountOf, placeLabel } from "../lib/stock";
import { readDay, recallSchema, type Recall } from "../lib/trace";
import { PreviewBadge, ProblemNote } from "./ledger-frame";
import { InvoiceTable } from "./trace-parts";
import { Figure, PlainTable, Small, TraceLink } from "./trace-tables";

type Customer = Recall["customers"][number];

function Reached({ recall, company }: { recall: Recall; company: LedgerCompany }) {
  const symbol = company.ledgerCurrency.symbol;
  const goods = recall.batches.flatMap((batch) => batch.places.map((place) => ({ ...place, batch })));
  return <>
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Figure label="In stock" value={statementAmount(recall.inStock, symbol)} note="Value in the books" /><Figure label="In production" value={statementAmount(recall.inProduction, symbol)} note="Whole batches" />
      <Figure label="Sold" value={statementAmount(recall.sold, symbol)} note="What customers were charged" /><Figure label="Still owed" value={statementAmount(recall.owed, symbol)} note="On the whole invoices with these goods" /></dl>
    <PlainTable title="Customers" rows={recall.customers} rowKey={(row: Customer) => row.partyId ?? row.name} empty="No customer has these goods." columns={[
      { header: "Customer", width: "46%", cell: (row) => row.name, total: "Total" }, { header: "Invoices", right: true, cell: (row) => row.invoices.length.toLocaleString("en-US"), total: recall.customers.reduce((sum, row) => sum + row.invoices.length, 0).toLocaleString("en-US") },
      { header: "Sales", right: true, cell: (row) => statementAmount(row.sales, symbol), total: statementAmount(recall.sold, symbol) }, { header: "Still owed", right: true, cell: (row) => statementAmount(row.owed, symbol), total: statementAmount(recall.owed, symbol) }]} />
    <InvoiceTable title="Invoices" sales={recall.customers.flatMap((row) => row.invoices)} company={company} empty="No invoice has these goods." />
    <PlainTable title="Where the goods are" note="The recalled batch, and every batch it was used in. A batch made with a recalled material is counted whole." rows={goods} rowKey={(row: (typeof goods)[number]) => `${row.batch.id}:${String(row.place)}`} empty="These goods were not in the books on this day." columns={[
      { header: "Batch", width: "30%", cell: (row) => <><TraceLink id={row.batch.id} label={row.batch.number} company={company} /><Small>{row.batch.item}</Small></> }, { header: "Place", cell: (row) => placeLabel(row.place) },
      { header: "Quantity", right: true, cell: (row) => row.quantity ? amountOf(row.quantity, row.batch.unit) : "–" }, { header: "In the books", right: true, cell: (row) => statementAmount(row.value, symbol) }, { header: "Actual cost", right: true, cell: (row) => statementAmount(row.actualCost, symbol) }]} />
  </>;
}

function RecallDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const asOf = readDay(params, company);
  const query = useRecallQuery({ ...ledgerAudit.trace, companyId: company.id, batchId: id, asOf }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? recallSchema.safeParse(query.currentData) : null, [query.currentData]);
  const recall = parsed?.success ? parsed.data : null; const crumbs = [{ label: "Recall value", to: ledgerPath("recall-value", company.id) }];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={recall ? `Recall of ${recall.number}` : "Recall"} crumbs={recall ? [...crumbs, { label: recall.number }] : crumbs} />
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><div className="flex flex-wrap items-center gap-2"><PreviewBadge /><span className="break-words text-muted-foreground">{recall ? `${recall.item} · ` : ""}{company.legalName}</span></div>
      <div className="flex items-center gap-2"><span aria-hidden="true">At the end of</span><div className="w-44"><DatePicker id="recall-as-of" label="At the end of" value={localDay(asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) setParams({ company: company.id, asOf: dateText(day) }, { replace: true }); }} /></div></div></div>
    {query.error || (parsed && !parsed.success) ? <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The recall value could not be read."} onRetry={() => void query.refetch()} />
      : recall ? <Reached recall={recall} company={company} /> : <DetailPageSkeleton label="Loading recall value" />}
  </article>;
}

/** What a recall of one batch reaches: stock, production, customers and what they owe. */
export function RecallDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading recall value" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <RecallDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
