import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useAskWriteOffMutation, useAssignDisputeMutation, useDisputesQuery, useOpenDisputeMutation, useSettleDisputeMutation } from "../api/credit-api";
import { useRead } from "../hooks/use-read";
import { daysAgo, disputeFormSchema, disputeOutcomeOptions, disputesSchema, ownerFormSchema, settleFormSchema, writeOffFormSchema, type Dispute, type DisputeFormValues, type DisputePeople, type OwnerFormValues, type SettleFormValues, type WriteOffFormValues } from "../lib/credit";
import { dateText, dayInBooks, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { itemName, type OpenItem } from "../lib/open-items";
import { SaveDialog } from "./credit-form";

const options = (people: DisputePeople) => people.map((person) => ({ value: person.id, label: person.name ?? "Unnamed" }));

/** A customer disagrees with an invoice, or with a part of it. */
export function DisputeDialog({ company, item, onClose }: { company: LedgerCompany; item: OpenItem; onClose: () => void }) {
  const [open] = useOpenDisputeMutation(); const [requestId] = useState(() => crypto.randomUUID());
  const read = useRead(useDisputesQuery({ ...ledgerAudit.disputes, companyId: company.id }), disputesSchema, "The people could not be read."); const people = useMemo(() => options(read.data?.people ?? []), [read.data]);
  const form = useForm<DisputeFormValues>({ resolver: zodResolver(disputeFormSchema), defaultValues: { amount: item.currencyOpen, openedOn: new Date(), owner: null, reason: "" } });
  const fields: WizardField<DisputeFormValues>[] = [
    { type: InputTypes.NUMBER, name: "amount", label: "Amount disputed", min: 0, step: 0.01, required: true, description: `${formatMoney(item.currencyOpen, item.currency.symbol)} is still open.` }, { type: InputTypes.DATE, name: "openedOn", label: "Since", required: true, maxDate: daysAgo(0) },
    { type: InputTypes.SELECT, name: "owner", label: "Who looks after it", mode: "single", source: "sync", options: people, required: true }, { type: InputTypes.TEXTAREA, name: "reason", label: "What the customer says", required: true, className: "md:col-span-2" },
  ];
  return <SaveDialog permissionKey={ledgerKeys.createDispute} title={`Dispute on ${itemName(item)}`} description={`${item.party ?? "The customer"} disagrees with this invoice. The credit rule says whether the amount is left out of reminders and holds.`} form={form} fields={fields} submitLabel="Open the dispute" done="Dispute opened" problem={read.problem} onClose={onClose}
    send={(values) => open({ ...ledgerAudit.disputes, companyId: company.id, domainEntitiesFinanceLedgerOpenFinanceDisputeRequest: { requestId, entryLineId: item.id, amount: values.amount, openedOn: dateText(values.openedOn ?? new Date()), reason: values.reason, ownerId: values.owner?.value ?? "" } })} />;
}

export function OwnerDialog({ company, dispute, people, onClose }: { company: LedgerCompany; dispute: Dispute; people: DisputePeople; onClose: () => void }) {
  const [assign] = useAssignDisputeMutation(); const form = useForm<OwnerFormValues>({ resolver: zodResolver(ownerFormSchema), defaultValues: { owner: { value: dispute.ownerId, label: dispute.owner ?? "Unnamed" } } });
  const fields: WizardField<OwnerFormValues>[] = [{ type: InputTypes.SELECT, name: "owner", label: "Who looks after it", mode: "single", source: "sync", options: options(people), required: true, className: "md:col-span-2" }];
  return <SaveDialog permissionKey={ledgerKeys.assignDispute} title="Give this dispute to someone" description={`${dispute.document ?? "Invoice"} of ${dispute.customer}.`} form={form} fields={fields} submitLabel="Save" done="Dispute handed over" onClose={onClose}
    send={(values) => assign({ ...ledgerAudit.disputes, companyId: company.id, id: dispute.id, domainEntitiesFinanceLedgerAssignFinanceDisputeRequest: { ownerId: values.owner?.value ?? "", version: dispute.version } })} />;
}

export function SettleDialog({ company, dispute, onClose }: { company: LedgerCompany; dispute: Dispute; onClose: () => void }) {
  const [settle] = useSettleDisputeMutation(); const form = useForm<SettleFormValues>({ resolver: zodResolver(settleFormSchema), defaultValues: { outcome: null, settledOn: new Date(), text: "" } });
  const fields: WizardField<SettleFormValues>[] = [{ type: InputTypes.SELECT, name: "outcome", label: "How it ended", mode: "single", source: "sync", options: disputeOutcomeOptions, required: true }, { type: InputTypes.DATE, name: "settledOn", label: "Settled on", required: true, maxDate: daysAgo(0) }, { type: InputTypes.TEXTAREA, name: "text", label: "What was agreed", required: true, className: "md:col-span-2" }];
  return <SaveDialog permissionKey={ledgerKeys.settleDispute} title={`Settle the dispute on ${dispute.document ?? "this invoice"}`} description="This changes no amount. Give a credit through a credit note, as always." form={form} fields={fields} submitLabel="Settle" done="Dispute settled" onClose={onClose}
    send={(values) => settle({ ...ledgerAudit.disputes, companyId: company.id, id: dispute.id, domainEntitiesFinanceLedgerSettleFinanceDisputeRequest: { outcome: disputeOutcomeOptions.findIndex((option) => option.value === values.outcome?.value) as 0 | 1 | 2 | 3, outcomeText: values.text, settledOn: dateText(values.settledOn ?? new Date()), version: dispute.version } })} />;
}

/** Asks another person to give up an invoice, or a part of it. */
export function WriteOffDialog({ company, item, onClose }: { company: LedgerCompany; item: OpenItem; onClose: () => void }) {
  const [ask] = useAskWriteOffMutation(); const [requestId] = useState(() => crypto.randomUUID()); const form = useForm<WriteOffFormValues>({ resolver: zodResolver(writeOffFormSchema), defaultValues: { amount: item.currencyOpen, date: dayInBooks(company), reason: "" } });
  const fields: WizardField<WriteOffFormValues>[] = [{ type: InputTypes.NUMBER, name: "amount", label: "Amount", min: 0, step: 0.01, required: true, description: `${formatMoney(item.currencyOpen, item.currency.symbol)} is still open.` }, { type: InputTypes.DATE, name: "date", label: "Day in the books", required: true }, { type: InputTypes.TEXTAREA, name: "reason", label: "Why it will not be paid", required: true, className: "md:col-span-2" }];
  return <SaveDialog permissionKey={ledgerKeys.createWriteOff} title={`Write off ${itemName(item)}`} description={`${item.party ?? "The customer"} will not pay this. When another person approves, it is taken from what was set aside for expected losses.`} form={form} fields={fields} submitLabel="Send for approval" done="Write-off sent for approval" onClose={onClose}
    send={(values) => ask({ ...ledgerAudit.losses, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceWriteOffRequest: { requestId, entryLineId: item.id, amount: values.amount, date: dateText(values.date ?? new Date()), reason: values.reason } })} />;
}
