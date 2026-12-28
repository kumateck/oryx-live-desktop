import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useServerTable } from "@/shared/datatable";
import { usePageSearch } from "@/shared/search/page-search";
import { useTraceStartsQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { readTraceView, tracePath, traceKind, traceViews } from "../lib/trace";
import { LedgerFrame } from "./ledger-frame";
import { StartsTable } from "./starts-table";

function Starts({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const current = readTraceView(params); const sales = current.kind === traceKind.sale;
  const search = usePageSearch(sales ? "invoices or customers" : "batches or items");
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${current.view}|${search}` });
  const query = useTraceStartsQuery({ ...ledgerAudit.trace, companyId: company.id, kind: current.kind, ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  return <>
    <div role="group" aria-label="Start from" className="flex flex-wrap gap-1">{traceViews.map((item) => <Button key={item.view} size="sm" variant={item === current ? "default" : "outline"} aria-pressed={item === current} onClick={() => setParams({ company: company.id, view: item.view }, { replace: true })}>{item.label}</Button>)}</div>
    <StartsTable key={current.view} label={current.label} sales={sales} company={company} query={query} table={table} path={tracePath} empty={search ? "Nothing has this name or number" : sales ? "No goods were sold yet" : "No batches yet"} />
  </>;
}

/** Choose where a trace begins. */
export function TracePage() {
  return <LedgerFrame title="Trace goods" description="From a customer invoice back to the batch, the material and the supplier's bill. Or from a batch on to its customers.">{(company) => <Starts key={company.id} company={company} />}</LedgerFrame>;
}
