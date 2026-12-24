import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { newTaxDocumentAccess } from "../lib/access";
import { dateText, localDay, type LedgerCompany } from "../lib/ledger";
import { readTaxChoice, taxLineViews, type TaxChoice } from "../lib/tax";
import { LedgerFrame } from "./ledger-frame";
import { TaxDocumentDialog } from "./tax-document-dialog";
import { TaxLinesTable } from "./tax-lines-table";
import { TaxNotice } from "./tax-notice";
import { TaxReportView } from "./tax-report";

const views = [{ view: "report", label: "Report" }, { view: "documents", label: "Documents" }] as const;

function Tax({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const choice = useMemo(() => readTaxChoice(params, company), [params, company]);
  const change = useCallback((next: Partial<TaxChoice>) => { const { view, from, to, list } = { ...choice, ...next }; setParams({ company: company.id, view, from, to, ...(view === "documents" ? { list } : {}) }, { replace: true }); }, [choice, company.id, setParams]);
  const day = (id: "from" | "to", label: string, first: string, last: string) => <div className="w-40 space-y-1 text-sm"><span aria-hidden="true">{label}</span><DatePicker id={`tax-${id}`} label={label} value={localDay(choice[id])} minDate={localDay(first)} maxDate={localDay(last)} onChange={(value) => { if (value) change({ [id]: dateText(value) }); }} /></div>;
  return <><TaxNotice company={company} /><div className="flex flex-wrap items-end justify-between gap-3">
    <div role="group" aria-label="Show" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === choice.view ? "default" : "outline"} aria-pressed={item.view === choice.view} onClick={() => change({ view: item.view })}>{item.label}</Button>)}</div>
    <div className="flex flex-wrap items-end gap-3">{choice.view === "documents" ? <div className="w-64 space-y-1 text-sm"><span aria-hidden="true">List</span><Select value={choice.list} onValueChange={(list) => change({ list })}><SelectTrigger aria-label="List" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{taxLineViews.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></div> : null}
      {day("from", "From", company.firstDate, choice.to)}{day("to", "To", choice.from, company.lastDate)}</div></div>
    {choice.view === "report" ? <TaxReportView company={company} choice={choice} /> : <TaxLinesTable company={company} choice={choice} />}</>;
}

/** What the tax accounts hold and why, and every document with tax. */
export function TaxPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Tax" description="What the tax accounts hold on a day, and the documents behind them." keepView action={(company) => <PermissionGuard require={newTaxDocumentAccess}><Button size="sm" disabled={!company.taxCurrency} onClick={() => setAdding(true)}><Plus />New document</Button></PermissionGuard>}>
    {(company) => <><Tax key={company.id} company={company} />{adding ? <TaxDocumentDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
