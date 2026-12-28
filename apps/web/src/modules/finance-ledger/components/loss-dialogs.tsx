import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAskLossRatesMutation, useAskRecoveryMutation, useLossDraftMutation, usePrepareLossMutation } from "../api/credit-api";
import { lastMonthEnd, lossBands, lossDraftSchema, lossFormSchema, ratesFormSchema, writeOffFormSchema, type LossDraft, type LossFormValues, type LossRates, type RatesFormValues, type WriteOff, type WriteOffFormValues } from "../lib/credit";
import { dateText, dayInBooks, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { SaveDialog, refusal } from "./credit-form";
import { LossFigures, LossRows } from "./loss-rows";
import { formatMoney } from "@/shared/procurement/price";

/** How much of each age is expected not to be paid. */
export function RatesDialog({ company, now, onClose }: { company: LedgerCompany; now: LossRates | null; onClose: () => void }) {
  const [ask] = useAskLossRatesMutation(); const nothing = Number.NaN;
  const form = useForm<RatesFormValues>({ resolver: zodResolver(ratesFormSchema), defaultValues: { fromDate: new Date(), notDue: now?.notDue ?? nothing, days1To30: now?.days1To30 ?? nothing, days31To60: now?.days31To60 ?? nothing, days61To90: now?.days61To90 ?? nothing, over90: now?.over90 ?? nothing, basis: "" } });
  const fields: WizardField<RatesFormValues>[] = [{ type: InputTypes.DATE, name: "fromDate", label: "First day", required: true }, ...lossBands.map(([name, label]) => ({ type: InputTypes.NUMBER, name, label: `${label}, %`, min: 0, max: 100, step: 0.01, required: true }) as const),
    { type: InputTypes.TEXTAREA, name: "basis", label: "Where the rates come from", required: true, className: "md:col-span-2", placeholder: "For example, what was lost in the last three years, and what is expected now" }];
  return <SaveDialog permissionKey={ledgerKeys.editLossRates} title="New loss rates" description="The part of each age that is expected not to be paid. Agree them with your accountant." form={form} fields={fields} submitLabel="Send for approval" done="Rates sent for approval" onClose={onClose}
    send={({ fromDate, ...values }) => ask({ ...ledgerAudit.losses, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceLossRatesRequest: { ...values, fromDate: dateText(fromDate ?? new Date()) } })} />;
}

/** Works out the losses expected at a month end, shows them, and sends them for approval. */
export function LossDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createLoss); const [work, working] = useLossDraftMutation(); const [prepare, preparing] = usePrepareLossMutation(); const [requestId] = useState(() => crypto.randomUUID());
  const [draft, setDraft] = useState<{ found: LossDraft; asked: string } | null>(null); const [message, setMessage] = useState("");
  const form = useForm<LossFormValues>({ resolver: zodResolver(lossFormSchema), defaultValues: { date: lastMonthEnd(dayInBooks(company)), assessed: [] } }); const list = useFieldArray({ control: form.control, name: "assessed" });
  const customers = draft?.found.rows.flatMap((row) => row.partyId ? [{ value: row.partyId, label: row.name }] : []) ?? []; const busy = working.isLoading || preparing.isLoading;
  const request = (values: LossFormValues) => ({ requestId, date: dateText(values.date ?? new Date()), assessed: values.assessed.map((row) => ({ partyId: row.customer?.value ?? "", amount: row.amount, reason: row.reason })) });
  const run = (send: boolean) => form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage(""); const body = request(values); const asked = JSON.stringify(body); const base = { ...ledgerAudit.losses, companyId: company.id, domainEntitiesFinanceLedgerPrepareFinanceLossRequest: body };
    if (send && draft?.asked === asked) { const refused = refusal(await prepare(base)); if (refused) { setMessage(refused); return; } toast.success("Expected losses sent for approval"); onClose(); return; }
    // What is sent is always what was shown last.
    const answer = await work(base); const refused = refusal(answer); if (refused) { setMessage(refused); return; }
    const parsed = lossDraftSchema.safeParse(answer.data); if (!parsed.success) { setMessage("The losses could not be read."); return; }
    setDraft({ found: parsed.data, asked }); if (send) setMessage("The amounts were worked out again. Check them, then send.");
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className="sm:max-w-5xl"><DialogHeader><DialogTitle>Expected losses at a month end</DialogTitle><DialogDescription>ORYX uses the approved rates. Where you know more about a customer, enter your own amount for it.</DialogDescription></DialogHeader>
    <form noValidate onSubmit={(event) => { event.preventDefault(); void run(draft !== null)(event); }} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4"><DialogBody className="space-y-4">
      <div className="flex flex-wrap items-end gap-3"><div className="w-56"><FormWizard form={form} fields={[{ type: InputTypes.DATE, name: "date", label: "Last day of the month", required: true }]} /></div>{draft ? <Button type="button" variant="outline" disabled={busy} onClick={(event) => void run(false)(event)}>{working.isLoading ? <Spinner /> : null}Work out again</Button> : null}</div>
      {draft ? <><LossFigures needed={draft.found.needed} held={draft.found.held} symbol={draft.found.currency.symbol} /><LossRows rows={draft.found.rows} symbol={draft.found.currency.symbol} />
        <section aria-label="Your own assessment" className="space-y-3 rounded-lg border p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h3 className="text-sm font-semibold">Your own assessment</h3><p className="text-xs text-muted-foreground">It takes the place of the rates for that customer.</p></div><Button type="button" size="sm" variant="outline" disabled={!customers.length} onClick={() => list.append({ customer: null, amount: Number.NaN, reason: "" })}><Plus />Add a customer</Button></div>
          {list.fields.map((row, index) => <div key={row.id} className="flex items-start gap-2 border-t pt-3"><div className="min-w-0 flex-1"><FormWizard form={form} className="md:grid-cols-3" fields={[{ type: InputTypes.SELECT, name: `assessed.${index}.customer`, label: "Customer", mode: "single", source: "sync", options: customers, required: true }, { type: InputTypes.NUMBER, name: `assessed.${index}.amount`, label: "Expected loss", min: 0, step: 0.01, required: true }, { type: InputTypes.TEXT, name: `assessed.${index}.reason`, label: "Reason", required: true }]} /></div>
            <Button type="button" size="icon" variant="ghost" aria-label={`Remove assessment ${index + 1}`} onClick={() => list.remove(index)}><Trash2 /></Button></div>)}</section></> : null}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy || !permission.allowed}>{busy ? <Spinner /> : null}{draft ? "Send for approval" : "Work out"}</Button></DialogFooter></form></DialogContent></Dialog>;
}

/** A customer paid something after its debt was given up. */
export function RecoveryDialog({ company, row, onClose }: { company: LedgerCompany; row: WriteOff; onClose: () => void }) {
  const [ask] = useAskRecoveryMutation(); const [requestId] = useState(() => crypto.randomUUID()); const left = row.amount - row.recovered;
  const form = useForm<WriteOffFormValues>({ resolver: zodResolver(writeOffFormSchema), defaultValues: { amount: Math.round(left * 100) / 100, date: dayInBooks(company), reason: "" } });
  const fields: WizardField<WriteOffFormValues>[] = [{ type: InputTypes.NUMBER, name: "amount", label: "Amount", min: 0, step: 0.01, required: true, description: `${formatMoney(left, row.currency.symbol)} was given up and did not come back.` }, { type: InputTypes.DATE, name: "date", label: "Day in the books", required: true }, { type: InputTypes.TEXTAREA, name: "reason", label: "What happened", required: true, className: "md:col-span-2" }];
  return <SaveDialog permissionKey={ledgerKeys.createRecovery} title={`${row.customer} pays after all`} description={`The customer owes this part of ${row.document} again, so its payment can be recorded and matched as always.`} form={form} fields={fields} submitLabel="Send for approval" done="Recovery sent for approval" onClose={onClose}
    send={(values) => ask({ ...ledgerAudit.losses, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceWriteOffRecoveryRequest: { requestId, writeOffId: row.id, amount: values.amount, date: dateText(values.date ?? new Date()), reason: values.reason } })} />;
}
