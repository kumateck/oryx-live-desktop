import { DatePicker } from "@/shared/date-pickers/date-picker";
import { dateText, localDay, type LedgerCompany } from "../lib/ledger";

/** One day inside the books of the company. */
export function DayChoice({ id, label, value, company, first, last, onChange }: { id: string; label: string; value: string; company: LedgerCompany; first?: string; last?: string; onChange: (value: string) => void }) {
  return <div className="w-40 space-y-1 text-sm"><span aria-hidden="true">{label}</span><DatePicker id={id} label={label} value={localDay(value)} minDate={localDay(first ?? company.firstDate)} maxDate={localDay(last ?? company.lastDate)} onChange={(day) => { if (day) onChange(dateText(day)); }} /></div>;
}
