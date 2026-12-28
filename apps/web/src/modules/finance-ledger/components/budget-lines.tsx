import { useState } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useRemoveBudgetLineMutation, useRemoveForecastLineMutation } from "../api/budget-api";
import { budgetKind, budgetStatus, budgetStepKeys, centreText, monthNames, signed, type Budget, type BudgetLine } from "../lib/budgets";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { BudgetLineDialog } from "./budget-line-dialog";

const income = 3; const named = (line: BudgetLine) => `${line.accountNumber} ${line.accountName}`;
const right = "text-right tabular-nums";

export function MonthsDialog({ title, detail, names, months, symbol, onClose }: { title: string; detail: string; names: readonly string[]; months: readonly number[]; symbol: string | null; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{detail}</DialogDescription></DialogHeader>
    <DialogBody><Table aria-label="Months"><TableBody>{months.map((amount, index) => <TableRow key={names[index] ?? index}><TableCell>{names[index]}</TableCell><TableCell className={right}>{signed(amount, symbol)}</TableCell></TableRow>)}</TableBody></Table></DialogBody></DialogContent></Dialog>;
}

function RemoveLine({ company, budget, line, onClose }: { company: LedgerCompany; budget: Budget; line: BudgetLine; onClose: () => void }) {
  const [removeBudget] = useRemoveBudgetLineMutation(); const [removeForecast] = useRemoveForecastLineMutation(); const keys = budgetStepKeys(budget.kind);
  if (!keys.edit) return null;
  return <ConfirmActionDialog title="Remove this line?" description={`${named(line)}, ${centreText(line)}: ${signed(line.total, company.ledgerCurrency.symbol)} for the year.`} confirmLabel="Remove" busyLabel="Removing…" require={keys.edit} onClose={onClose} onConfirm={async () => {
    const request = { ...ledgerAudit.budgets, companyId: company.id, id: budget.id, lineId: line.id, version: budget.version };
    const result = budget.kind === budgetKind.forecast ? await removeForecast(request) : await removeBudget(request);
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Line removed"); return null;
  }} />;
}

/** The lines of a budget, income first, with their total for the year. Beside a revision stands what each line was before. */
export function BudgetLines({ company, budget }: { company: LedgerCompany; budget: Budget }) {
  const [open, setOpen] = useState<{ line: BudgetLine; step: "months" | "edit" | "remove" } | null>(null); const symbol = company.ledgerCurrency.symbol; const names = monthNames(budget.startDate);
  const draft = budget.status === budgetStatus.draft; const compared = budget.basedOn !== null && budget.kind !== budgetKind.transfer; const keys = budgetStepKeys(budget.kind); const close = () => setOpen(null);
  const row = (line: BudgetLine, gone = false) => <TableRow key={line.id}><TableCell className="whitespace-normal break-words">{named(line)}</TableCell><TableCell className="whitespace-normal break-words">{centreText(line)}</TableCell>
    <TableCell className={right}>{gone ? "Removed" : signed(line.total, symbol)}</TableCell>{compared ? <><TableCell className={right}>{signed(gone ? line.total : line.before ?? 0, symbol)}</TableCell><TableCell className={right}>{signed((gone ? 0 : line.total) - (gone ? line.total : line.before ?? 0), symbol)}</TableCell></> : null}
    <TableCell>{gone ? null : <TableMenu label={`Actions for ${named(line)}, ${centreText(line)}`} items={[{ id: "months", label: "Show the months", icon: Eye, onSelect: () => setOpen({ line, step: "months" }) },
      ...(draft && keys.edit ? [{ id: "edit", label: "Change", icon: Pencil, require: keys.edit, onSelect: () => setOpen({ line, step: "edit" }) }, { id: "remove", label: "Remove", icon: Trash2, destructive: true, require: keys.edit, onSelect: () => setOpen({ line, step: "remove" }) }] : [])]} />}</TableCell></TableRow>;
  const part = (label: string, lines: readonly BudgetLine[], total: number) => lines.length === 0 ? null : <TableBody key={label}><TableRow className="hover:bg-transparent"><TableHead scope="colgroup" colSpan={compared ? 6 : 4} className="pt-3 font-semibold text-foreground">{label}</TableHead></TableRow>
    {lines.map((line) => row(line))}<TableRow className="border-t font-medium"><TableCell colSpan={2}>Total {label.toLowerCase()}</TableCell><TableCell className={right}>{signed(total, symbol)}</TableCell>{compared ? <TableCell colSpan={2} /> : null}<TableCell /></TableRow></TableBody>;
  return <section aria-label="Lines" className="space-y-2"><h2 className="font-medium">Lines</h2>
    {budget.lines.length === 0 && budget.removed.length === 0 ? <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">{draft ? "No lines yet. Add a line or load a sheet." : budget.kind === budgetKind.transfer ? "The lines are worked out from the budget that counts on the day it is approved." : "No lines."}</p>
      : <div className="rounded-lg border bg-card"><Table aria-label="Budget lines" className="table-fixed"><TableHeader><TableRow><TableHead>Account</TableHead><TableHead className="w-[22%]">Cost centre</TableHead><TableHead className="w-36 text-right">Year</TableHead>
        {compared ? <><TableHead className="w-36 text-right">Version {budget.basedOn?.number}</TableHead><TableHead className="w-36 text-right">Change</TableHead></> : null}<TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
        {part("Income", budget.lines.filter((line) => line.accountType === income), budget.income)}{part("Costs", budget.lines.filter((line) => line.accountType !== income), budget.costs)}
        {budget.removed.length ? <TableBody><TableRow className="hover:bg-transparent"><TableHead scope="colgroup" colSpan={6} className="pt-3 font-semibold text-foreground">No longer in the budget</TableHead></TableRow>{budget.removed.map((line) => row(line, true))}</TableBody> : null}</Table></div>}
    {open?.step === "months" ? <MonthsDialog title={named(open.line)} detail={`${centreText(open.line)}, ${signed(open.line.total, symbol)} for the year.`} names={names} months={open.line.months} symbol={symbol} onClose={close} />
      : open?.step === "edit" ? <BudgetLineDialog company={company} budget={budget} line={open.line} onClose={close} /> : open?.step === "remove" ? <RemoveLine company={company} budget={budget} line={open.line} onClose={close} /> : null}
  </section>;
}
