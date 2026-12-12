import { Button } from "@/components/ui/button";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { daysText, leaveLineKinds, leaveYearLabel, signedDays, type LeaveLine, type LeaveStatement } from "./leave-balance-api";

const column = dataTableColumns<LeaveLine>();
const columns = column.columns([
  column.accessor("recordedAt", { header: "Recorded", size: 170, enableSorting: false, cell: ({ row }) => <span>{formatDateTime(row.original.recordedAt)}{row.original.recordedBy ? <span className="block text-muted-foreground">{row.original.recordedBy}</span> : null}</span> }),
  column.accessor((row) => leaveLineKinds[row.kind] ?? "Other", { id: "kind", header: "What changed", size: 170, enableSorting: false }),
  column.accessor((row) => formatDate(row.date) ?? "", { id: "date", header: "For", size: 120, enableSorting: false }),
  column.accessor((row) => row.note ?? "", { id: "note", header: "Note", enableSorting: false, cell: ({ row }) => <span className="break-words">{row.original.note ?? "–"}</span> }),
  column.accessor("days", { header: "Days", size: 90, enableSorting: false, cell: ({ row }) => <span className="tabular-nums">{signedDays(row.original.days)}</span> }),
  column.accessor("balance", { header: "Balance", size: 90, enableSorting: false, cell: ({ row }) => <span className="font-medium tabular-nums">{row.original.balance}</span> }),
]);

/** A leave year's figures. Every one of them is the sum of lines in `LeaveLines`. */
export function LeaveFigures({ statement }: { statement: LeaveStatement }) {
  const { balance } = statement;
  return <KeyFacts>
    <KeyFact label="Days left" value={balance.balance} state={balance.balance < 0 ? "overdue" : "none"} note={balance.balance < 0 ? "More leave was taken than given so far" : `Leave year ${formatDate(statement.yearStart) ?? ""} to ${formatDate(statement.yearEnd) ?? ""}`} />
    <KeyFact label="Days a year" value={balance.daysPerYear} note={statement.entitlementId ? "Set for this person" : "From the leave rules, grade or designation"} />
    <KeyFact label="Added so far" value={balance.allowed} note="Given, carried in and changed by HR" />
    <KeyFact label="Approved leave" value={balance.used} note={balance.waiting > 0 ? `${daysText(balance.waiting)} more waiting for approval` : "Taken or still to come"} />
    {statement.carriedLeft > 0 && statement.carriedUntil ? <KeyFact label="Use first" value={daysText(statement.carriedLeft)} state="soon" note={`Carried from last year. They expire after ${formatDate(statement.carriedUntil) ?? "the date set"}.`} />
      : balance.closed !== 0 ? <KeyFact label="Expired or moved on" value={balance.closed} note="No longer part of this year" /> : null}
  </KeyFacts>;
}

export function LeaveYears({ statement, onChange }: { statement: LeaveStatement; onChange: (year: number) => void }) {
  const shown = statement.balance.year;
  const years = [...new Set([...statement.years, shown])].sort((a, b) => b - a);
  if (years.length < 2) return null;
  return <div role="group" aria-label="Leave year" className="flex flex-wrap gap-1">
    {years.map((year) => <Button key={year} type="button" size="sm" variant={year === shown ? "secondary" : "ghost"} aria-pressed={year === shown} onClick={() => onChange(year)}>{leaveYearLabel(year, statement.yearStart)}</Button>)}
  </div>;
}

export function LeaveLines({ statement, refreshing = false, fill = true }: { statement: LeaveStatement; refreshing?: boolean; fill?: boolean }) {
  return <ClientDataTable label="Leave record" columns={columns} rows={statement.lines} getRowId={(row) => row.id} refreshing={refreshing} fill={fill}
    emptyTitle="Nothing recorded for this leave year" emptyDescription="Days given, leave requested and changes by HR appear here, one line each." />;
}
