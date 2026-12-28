import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useChangeLeaseMutation, useEndLeaseMutation, usePayLeaseMutation } from "../api/ledger-api";
import { blank, given } from "../lib/asset-forms";
import { emptyGroup, leaseChangeSchemaFor, leaseSteps, paymentList, shareFrom, type Lease, type LeaseChangeFormValues, type LeaseStep } from "../lib/leases";
import { currencyName, dateText, dayInBooks, ledgerAudit, localDay, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { LeaseChangePaymentsEditor } from "./lease-payments-editor";
import { ProblemNote } from "./ledger-frame";

/** The first day of the month after this one: contract changes start on the first of a month. */
const nextFirst = (company: LedgerCompany) => { const day = dayInBooks(company); return day.getDate() === 1 ? day : new Date(day.getFullYear(), day.getMonth() + 1, 1); };

/** A payment, a changed contract or an early end. Each goes to its own address with its own key. */
export function LeaseChangeDialog({ company, lease, step, onClose }: { company: LedgerCompany; lease: Lease; step: LeaseStep; onClose: () => void }) {
  const words = leaseSteps[step]; const permission = usePermissionAction(words.key); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const [pay, paying] = usePayLeaseMutation(); const [change, changing] = useChangeLeaseMutation(); const [end, ending] = useEndLeaseMutation(); const busy = paying.isLoading || changing.isLoading || ending.isLoading;
  const currency = currencyName(lease.currency); const exempt = lease.exemption !== 0; const next = lease.payments.find((item) => item.date > (lease.moves.filter((move) => move.paid > 0).at(-1)?.date ?? ""));
  const form = useForm<LeaseChangeFormValues>({ resolver: zodResolver(leaseChangeSchemaFor(step)), defaultValues: { date: step === "payments" ? dayInBooks(company) : nextFirst(company), reason: "", amount: step === "payments" ? next?.amount ?? blank : blank, yearRate: lease.yearRate === null ? blank : Number((lease.yearRate * 100).toFixed(6)), endsOn: localDay(lease.endsOn), groups: step === "terms" ? [emptyGroup(null)] : [], givenBack: blank } });
  const fields: WizardField<LeaseChangeFormValues>[] = [{ type: InputTypes.DATE, name: "date", label: step === "payments" ? "Paid on" : step === "end" ? "Out of the books from" : "Changed from", required: true, minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate), ...(step === "payments" ? {} : { description: "The first day of a month." }) },
    ...(step === "payments" ? [{ type: InputTypes.NUMBER, name: "amount", label: `Paid, in ${currency}`, min: 0, required: true } as const] : []), ...(step === "end" && !exempt ? [{ type: InputTypes.NUMBER, name: "amount", label: `Paid for ending it, in ${currency}`, min: 0, description: "Empty when nothing was paid." } as const] : []),
    ...(step === "terms" ? [{ type: InputTypes.DATE, name: "endsOn", label: "New last day", required: true } as const, { type: InputTypes.NUMBER, name: "yearRate", label: "Interest of a year, in %", min: 0, max: 100, required: true, description: "The rate on the day of the change." } as const, { type: InputTypes.NUMBER, name: "givenBack", label: "Given back, in %", min: 0, max: 100, description: "The part of the thing that goes back. Empty when all of it stays." } as const] : []),
    { type: InputTypes.TEXT, name: "reason", label: step === "payments" ? "What for" : "Reason", required: true, className: "md:col-span-2" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const terms = step === "terms"; const request = { requestId, date: dateText(values.date), reason: values.reason, amount: terms ? 0 : given(values.amount) ?? 0, yearRate: terms ? shareFrom(values.yearRate) : null, endsOn: terms && values.endsOn ? dateText(values.endsOn) : null, payments: terms ? paymentList(values.groups) : [], givenBack: terms ? shareFrom(given(values.givenBack) ?? 0) : 0 };
    const result = await { payments: pay, terms: change, end }[step]({ ...ledgerAudit.leases, companyId: company.id, id: lease.id, domainEntitiesFinanceLedgerFinanceLeaseChangeRequest: request });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(words.done); onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent className={step === "terms" ? "sm:max-w-4xl" : "sm:max-w-xl"}><DialogHeader><DialogTitle>{words.title}: {lease.number}</DialogTitle><DialogDescription>{words.description}</DialogDescription></DialogHeader>
    <form noValidate className="contents" aria-label={words.title} onSubmit={(event) => void submit(event)}><DialogBody className="space-y-3"><FormWizard form={form} fields={fields} className="md:grid-cols-2" />
      {step === "terms" ? <LeaseChangePaymentsEditor form={form} currency={currency} symbol={lease.currency.symbol} /> : null}
      {exempt ? null : <p className="rounded-md bg-muted p-2 text-sm">Owed in the books now: {statementAmount(lease.amount, lease.currency.symbol)}.</p>}{message ? <ProblemNote message={message} /> : null}</DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy || !permission.allowed}>{busy ? <><Spinner />Sending…</> : "Send for approval"}</Button></DialogFooter></form></DialogContent></Dialog>;
}
