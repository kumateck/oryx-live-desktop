import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useUndoLedgerMatchMutation } from "../api/ledger-api";
import { useItemMatches } from "../hooks/use-open-items";
import { entriesAccess } from "../lib/access";
import { dateText, dayInBooks, entryPath, ledgerAudit, ledgerDate, ledgerKeys, localDay, reversalFormSchema, type LedgerCompany, type ReversalFormValues } from "../lib/ledger";
import { itemMatchSchema, itemName, type ItemMatch, type ItemView, type OpenItem } from "../lib/open-items";
import { ProblemNote } from "./ledger-frame";

function UndoDialog({ company, match, onClose }: { company: LedgerCompany; match: ItemMatch; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.undoMatch);
  const [undo, undoing] = useUndoLedgerMatchMutation();
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const earliest = localDay(match.date); const today = dayInBooks(company);
  const form = useForm<ReversalFormValues>({ resolver: zodResolver(reversalFormSchema), defaultValues: { date: today < earliest ? earliest : today, reason: "" } });
  const fields: WizardField<ReversalFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Open again from", required: true, minDate: earliest, maxDate: localDay(company.lastDate), description: "The days before it do not change." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await undo({ ...ledgerAudit.items, companyId: company.id, id: match.id, domainEntitiesFinanceLedgerUndoFinanceMatchRequest: { requestId, date: dateText(values.date), reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Match undone"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Undo this match?" description="The items are open again. An exchange difference this match posted is taken back. The match stays on record." form={form} fields={fields} columns=""
    submitLabel="Undo match" busy={undoing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** Everything one item was matched with, oldest first, and what was undone again. */
export function ItemHistoryDialog({ company, view, item, onClose }: { company: LedgerCompany; view: ItemView; item: OpenItem; onClose: () => void }) {
  const { allows } = useAccess();
  const [undoing, setUndoing] = useState<ItemMatch | null>(null);
  const query = useItemMatches(company, view, item.id);
  const parsed = useMemo(() => query.currentData ? itemMatchSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  if (undoing) return <UndoDialog company={company} match={undoing} onClose={() => setUndoing(null)} />;
  const failed = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The matches could not be read." : null;
  const matches = parsed?.success ? parsed.data : null;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-xl">
    <DialogHeader><DialogTitle>Matches of {itemName(item)}</DialogTitle><DialogDescription>{item.party ?? "Not named"} · {formatMoney(item.currencyAmount, item.currency.symbol)} in all</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3">
      {failed ? <ProblemNote message={failed} onRetry={() => void query.refetch()} /> : !matches ? <div role="status" aria-label="Loading matches" className="space-y-2"><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div>
        : matches.length ? <ul className="divide-y rounded-lg border">{matches.map((match) => <li key={match.id} className="flex items-start justify-between gap-3 p-3 text-sm">
          <div className="min-w-0 space-y-0.5 break-words"><p className="font-medium">{ledgerDate(match.date)} · {match.isUndo ? "Opened again" : "Matched"} {formatMoney(Math.abs(match.currencyAmount), item.currency.symbol)}{match.isUndone ? " (undone later)" : ""}</p>
            <p>With {match.with.map((other, index) => <span key={`${other.entryId}:${index}`}>{index ? ", " : ""}{allows(entriesAccess) ? <Link className="underline" to={entryPath(other.entryId, company.id)}>{itemName(other)}</Link> : itemName(other)}</span>)}</p>
            <p className="text-xs text-muted-foreground">{match.automatic ? "By ORYX" : `By ${match.createdBy ?? "–"}`}{match.reason ? ` · ${match.reason}` : ""}</p></div>
          {match.canUndo ? <PermissionGuard require={ledgerKeys.undoMatch}><Button size="sm" variant="outline" aria-label={`Undo the match of ${ledgerDate(match.date)}`} onClick={() => setUndoing(match)}>Undo</Button></PermissionGuard> : null}</li>)}</ul>
          : <p className="text-sm text-muted-foreground">Not matched with anything yet.</p>}
    </DialogBody>
    <DialogFooter><Button variant="outline" onClick={onClose}>Close</Button></DialogFooter>
  </DialogContent></Dialog>;
}
