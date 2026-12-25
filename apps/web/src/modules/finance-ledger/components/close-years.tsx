import { useState } from "react";
import { CalendarPlus, Lock } from "lucide-react";
import { cn } from "cn";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useOpenFinanceYearMutation, usePrepareYearTransferMutation } from "../api/ledger-api";
import { canMoveProfit, monthName, monthStatus, shortMonth, yearName, type CloseMonth, type CloseYear } from "../lib/closing";
import { entriesAccess } from "../lib/access";
import { entryPath, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

const monthWords = (month: CloseMonth) => month.status === monthStatus.closed ? month.reopeningWaits ? "Request" : "Closed" : month.isNextToClose ? "Next" : "Open";

function Profit({ company, item, years, onMove }: { company: LedgerCompany; item: CloseYear; years: readonly CloseYear[]; onMove: () => void }) {
  const symbol = company.ledgerCurrency.symbol; const { transfer } = item;
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
    <span>{item.profit < 0 ? "Loss" : "Profit"} {statementAmount(Math.abs(item.profit), symbol)}</span>
    {transfer ? <span>{transfer.status === 0 ? "Its move to retained earnings waits for approval" : item.moved ? "Moved to retained earnings" : `${statementAmount(item.profitToMove, symbol)} still to move`}
      <PermissionGuard require={entriesAccess}> <Link className="underline" to={entryPath(transfer.id, company.id)}>{transfer.number ? `Entry ${transfer.number}` : "Open entry"}</Link></PermissionGuard></span> : null}
    {canMoveProfit(item, years) ? <PermissionGuard require={ledgerKeys.moveProfit}><Button size="sm" variant="outline" onClick={onMove}>Move profit to retained earnings</Button></PermissionGuard> : null}
  </div>;
}

/** The months of each year as buttons, the newest year first, with what happens at the end of a year. */
export function CloseYears({ company, years, shown, onChoose }: { company: LedgerCompany; years: readonly CloseYear[]; shown: string | null; onChoose: (period: string) => void }) {
  const [step, setStep] = useState<{ kind: "open" | "move"; year: number; name: string } | null>(null);
  const [open] = useOpenFinanceYearMutation(); const [move] = usePrepareYearTransferMutation();
  const next = Math.max(...years.map((item) => item.year)) + 1; const base = { ...ledgerAudit.close, companyId: company.id };
  return <section aria-label="Months" className="shrink-0 space-y-3">
    {years.map((item) => <div key={item.year} className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1"><h2 className="text-sm font-semibold">Financial year {yearName(item)}</h2>
        <Profit company={company} item={item} years={years} onMove={() => setStep({ kind: "move", year: item.year, name: yearName(item) })} />
        {item.year === next - 1 ? <PermissionGuard require={ledgerKeys.openYear}><Button size="sm" variant="ghost" onClick={() => setStep({ kind: "open", year: next, name: String(next) })}><CalendarPlus />Open next year</Button></PermissionGuard> : null}</div>
      <div role="group" aria-label={`Months of ${yearName(item)}`} className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 xl:grid-cols-12">{item.months.map((month) => <button key={month.id} type="button" aria-pressed={month.id === shown} aria-label={`${monthName(month.startDate)}, ${monthWords(month).toLowerCase()}`} onClick={() => onChoose(month.id)}
        className={cn("min-w-0 rounded-lg border bg-card px-2 py-1 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring", month.id === shown && "border-primary ring-1 ring-primary")}>
        <span className="flex items-center justify-between gap-1 text-sm font-medium">{shortMonth(month.startDate)}{month.status === monthStatus.closed ? <Lock aria-hidden="true" className="size-3 text-muted-foreground" /> : null}</span>
        <span className={cn("block truncate text-xs text-muted-foreground", month.isNextToClose && "font-medium text-primary")}>{monthWords(month)}</span></button>)}</div>
    </div>)}
    {step?.kind === "open" ? <ConfirmActionDialog title="Open the next financial year?" description={`Adds twelve open months, starting in ${step.name}. Entries can then be dated in them.`} confirmLabel="Open year" busyLabel="Opening…" destructive={false} require={ledgerKeys.openYear} onClose={() => setStep(null)} onConfirm={async () => {
      const result = await open({ ...base, year: step.year }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("The next financial year is open"); return null;
    }} /> : null}
    {step?.kind === "move" ? <ConfirmActionDialog title={`Move the profit of ${step.name}?`} description="Prepares an entry on the first day of the next year that moves it to retained earnings. Another person approves it. The old year's figures do not change." confirmLabel="Send for approval" busyLabel="Preparing…" destructive={false}
      require={ledgerKeys.moveProfit} onClose={() => setStep(null)} onConfirm={async () => {
        const result = await move({ ...base, year: step.year }); if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Entry sent for approval"); return null;
      }} /> : null}
  </section>;
}
