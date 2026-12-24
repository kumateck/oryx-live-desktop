import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMonthYear } from "@/shared/format/dates";
import { useMonth, useMonthActions } from "../hooks/use-month-runs";
import { useRead } from "../hooks/use-read";
import { runDetailSchema, runPreviewSchema, type MonthRun, type RunLine } from "../lib/assets";
import { monthRuns, type RunKind } from "../lib/month-runs";
import type { LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { RowsSkeleton } from "./figures";
import { ProblemNote } from "./ledger-frame";

function LinesTable({ kind, lines, total, exchange }: { kind: RunKind; lines: readonly RunLine[]; total: number; exchange: number }) {
  const units = lines.some((line) => line.units !== 0); const rates = lines.some((line) => line.exchange !== 0); const right = "text-right tabular-nums";
  return <Table aria-label={monthRuns[kind].title} className="table-fixed"><TableHeader><TableRow><TableHead className="w-[46%]">{monthRuns[kind].thing}</TableHead><TableHead>Goes to</TableHead>{units ? <TableHead className="text-right">Made</TableHead> : null}{rates ? <TableHead className="text-right">Exchange</TableHead> : null}<TableHead className="text-right">{monthRuns[kind].amount}</TableHead></TableRow></TableHeader>
    <TableBody>{lines.map((line) => <TableRow key={line.id}><TableCell className="whitespace-normal break-words">{line.number} {line.name}</TableCell><TableCell>{kind === "interest" ? "Interest" : line.factory ? "Overhead" : "Expenses"}</TableCell>{units ? <TableCell className={right}>{line.units ? line.units.toLocaleString("en-US") : ""}</TableCell> : null}{rates ? <TableCell className={right}>{statementAmount(line.exchange, null)}</TableCell> : null}<TableCell className={right}>{statementAmount(line.amount, null)}</TableCell></TableRow>)}</TableBody>
    <TableFooter><TableRow><TableCell colSpan={units ? 3 : 2}>Total</TableCell>{rates ? <TableCell className={right}>{statementAmount(exchange, null)}</TableCell> : null}<TableCell className={right}>{statementAmount(total, null)}</TableCell></TableRow></TableFooter></Table>;
}

/** What a month was charged with, as it was prepared. */
export function MonthDialog({ company, kind, run, onClose }: { company: LedgerCompany; kind: RunKind; run: MonthRun; onClose: () => void }) {
  const query = useMonth(company, kind, run.id); const { data, problem } = useRead(query, runDetailSchema, "The month could not be read.");
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>{monthRuns[kind].title} of {formatMonthYear(run.month)}</DialogTitle><DialogDescription>Prepared by {run.createdBy ?? "–"}{run.decidedBy ? `, decided by ${run.decidedBy}` : ""}.</DialogDescription></DialogHeader>
    <DialogBody>{problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : data ? <LinesTable kind={kind} lines={data.lines} total={data.total} exchange={data.exchange} /> : <RowsSkeleton label="Loading the month" />}</DialogBody>
    <DialogFooter><Button variant="outline" onClick={onClose}>Close</Button></DialogFooter></DialogContent></Dialog>;
}

interface UnitsForm { units: { id: string; amount: number }[] }

/** Works out the next month, asks what machines made when that decides their depreciation, and sends it for approval. */
export function PrepareMonthDialog({ company, kind, month, onClose }: { company: LedgerCompany; kind: RunKind; month: string; onClose: () => void }) {
  const words = monthRuns[kind]; const permission = usePermissionAction(words.prepareKey); const { preview: [work, working], prepare: [prepare, preparing] } = useMonthActions(kind);
  const [shown, setShown] = useState<z.infer<typeof runPreviewSchema> | null>(null); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID()); const [asked, setAsked] = useState<RunLine[]>([]);
  const form = useForm<UnitsForm>({ defaultValues: { units: [] } }); const { setValue } = form; const companyId = company.id; const audit = words.audit;
  const workOut = useCallback(async (units: { assetId: string; units: number }[]) => {
    setMessage("");
    const result = await work({ ...audit, companyId, domainEntitiesFinanceLedgerFinanceAssetRunRequest: { requestId, month, units } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const parsed = runPreviewSchema.safeParse(result.data); if (!parsed.success) { setMessage("The month could not be read."); return; }
    setShown(parsed.data);
    if (parsed.data.needUnits.length && !units.length) { setAsked(parsed.data.needUnits); setValue("units", parsed.data.needUnits.map((line) => ({ id: line.id, amount: Number.NaN }))); }
  }, [audit, companyId, month, requestId, setValue, work]);
  useEffect(() => { void workOut([]); }, [workOut]);
  const values = form.watch("units"); const made = values.map((item) => ({ assetId: item.id, units: item.amount })); const complete = made.every((item) => item.units >= 0);
  const fields: WizardField<UnitsForm>[] = asked.map((line, index) => ({ type: InputTypes.NUMBER, name: `units.${index}.amount`, label: `Made by ${line.number} ${line.name}`, min: 0, required: true }));
  // Numbers that were typed after the last calculation have to be worked out before the month can be sent.
  const current = shown !== null && !shown.problems.length && made.every((item) => (shown.lines.find((line) => line.id === item.assetId)?.units ?? 0) === item.units); const busy = working.isLoading || preparing.isLoading;
  const send = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await prepare({ ...audit, companyId, domainEntitiesFinanceLedgerFinanceAssetRunRequest: { requestId, month, units: made } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Month sent for approval"); onClose();
  };
  const problems = shown?.problems.filter((problem) => !asked.length || shown.needUnits.length === 0 || !problem.startsWith("Enter how much each")) ?? [];
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>{words.title} of {formatMonthYear(month)}</DialogTitle><DialogDescription>Another person approves it, and one entry is posted on the last day of the month.</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3">{asked.length ? <section aria-label="What was made" className="space-y-2"><p className="text-sm">These assets are depreciated by what they made in the month. Zero is fine.</p><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></section> : null}
      {!shown ? message ? null : <RowsSkeleton label="Working out the month" /> : shown.lines.length ? <LinesTable kind={kind} lines={shown.lines} total={shown.total} exchange={shown.exchange} /> : null}
      {problems.map((problem) => <p key={problem} role="alert" className="text-sm text-destructive">{problem}</p>)}{message ? <ProblemNote message={message} onRetry={() => void workOut(asked.length && complete ? made : [])} /> : null}</DialogBody>
    <DialogFooter><Button variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>{asked.length ? <Button variant="outline" disabled={busy || !complete} onClick={() => void workOut(made)}>{working.isLoading ? <><Spinner />Working out…</> : "Work out"}</Button> : null}
      <Button disabled={busy || !permission.allowed || !current} onClick={() => void send()}>{preparing.isLoading ? <><Spinner />Sending…</> : "Send for approval"}</Button></DialogFooter></DialogContent></Dialog>;
}
