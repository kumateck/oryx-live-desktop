import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { dateText, localDay, type LedgerCompany } from "../lib/ledger";
import type { StatementChoice } from "../lib/statements";

export function StatementDay({ id, label, value, first, last, onChange }: { id: string; label: string; value: string; first?: string; last?: string; onChange: (value: string) => void }) {
  return <div className="w-40 space-y-1 text-sm"><span aria-hidden="true">{label}</span><DatePicker id={id} label={label} value={localDay(value)} onChange={(day) => { if (day) onChange(dateText(day)); }}
    {...(first ? { minDate: localDay(first) } : {})} {...(last ? { maxDate: localDay(last) } : {})} /></div>;
}

/** Which days a statement covers, and what it is compared with. */
export function StatementDates({ company, choice, onChange }: { company: LedgerCompany; choice: StatementChoice; onChange: (next: Partial<StatementChoice>) => void }) {
  const period = choice.view === "profit-and-loss";
  const options = [{ value: "none", label: "Nothing" }, { value: "previous", label: period ? "The period just before" : "End of the previous month" }, { value: "dates", label: period ? "Chosen dates" : "A chosen day" }];
  return <div className="flex flex-wrap items-end gap-3">
    {period ? <StatementDay id="statement-from" label="From" value={choice.from} first={company.firstDate} last={choice.to} onChange={(from) => onChange({ from })} /> : null}
    <StatementDay id="statement-to" label={period ? "To" : "At the end of"} value={choice.to} first={period ? choice.from : company.firstDate} last={company.lastDate} onChange={(to) => onChange({ to })} />
    {choice.view === "trial-balance" ? null : <div className="w-56 space-y-1 text-sm"><span aria-hidden="true">Compare with</span>
      <Select value={choice.compare} onValueChange={(value) => onChange({ compare: value === "previous" || value === "dates" ? value : "none" })}><SelectTrigger aria-label="Compare with" className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select></div>}
    {choice.view !== "trial-balance" && choice.compare === "dates" ? <>
      {period ? <StatementDay id="statement-compare-from" label="Compare from" value={choice.compareFrom} last={choice.compareTo} onChange={(compareFrom) => onChange({ compareFrom })} /> : null}
      <StatementDay id="statement-compare-to" label={period ? "Compare to" : "Compare day"} value={choice.compareTo} {...(period ? { first: choice.compareFrom } : {})} last={company.lastDate} onChange={(compareTo) => onChange({ compareTo })} /></> : null}
  </div>;
}
