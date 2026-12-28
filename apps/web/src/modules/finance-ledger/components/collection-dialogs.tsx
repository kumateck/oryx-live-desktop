import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAddCollectionNoteMutation, useAddPromiseMutation, useConfirmReminderMutation, usePrepareReminderMutation, useReminderDraftQuery, useSaveReminderLevelMutation } from "../api/credit-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { daysAgo, levelFormSchema, noteFormSchema, reminderDraftSchema, reminderFormSchema, sentFormSchema, type LevelFormValues, type NoteFormValues, type Reminder, type ReminderDraft, type ReminderFormValues, type ReminderLevel, type SentFormValues } from "../lib/credit";
import { currencyName, dateText, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { SaveDialog } from "./credit-form";
import { RowsSkeleton } from "./figures";
import { ProblemNote } from "./ledger-frame";

/** What a customer said, and what it promised to pay when `promise` is set. */
export function NoteDialog({ company, partyId, name, promise, onClose }: { company: LedgerCompany; partyId: string; name: string; promise: boolean; onClose: () => void }) {
  const [note] = useAddCollectionNoteMutation(); const [add] = useAddPromiseMutation(); const currencies = useLedgerCurrencies(); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<NoteFormValues>({ resolver: zodResolver(noteFormSchema), defaultValues: { promise, date: new Date(), contact: "", text: "", nextOn: null, amount: null, currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, promisedOn: null } });
  const fields: WizardField<NoteFormValues>[] = [
    ...(promise ? [{ type: InputTypes.NUMBER, name: "amount", label: "Amount promised", min: 0, step: 0.01, required: true }, { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies.options, required: true },
      { type: InputTypes.DATE, name: "promisedOn", label: "To be paid by", required: true, minDate: daysAgo(0) }] as const : []),
    { type: InputTypes.DATE, name: "date", label: "Day of the talk", required: true, maxDate: daysAgo(0) }, { type: InputTypes.TEXT, name: "contact", label: "Spoke to", placeholder: "Name or department" }, { type: InputTypes.DATE, name: "nextOn", label: "Follow up on" },
    { type: InputTypes.TEXTAREA, name: "text", label: "What was said", required: true, className: "md:col-span-2" },
  ];
  return <SaveDialog permissionKey={promise ? ledgerKeys.createPromise : ledgerKeys.createNote} title={promise ? `Promise of ${name}` : `Note about ${name}`} description={promise ? "Money received after today counts towards it. ORYX shows whether the promise was kept." : "What was said, for whoever asks next."} form={form} fields={fields}
    submitLabel={promise ? "Save the promise" : "Save the note"} done={promise ? "Promise saved" : "Note saved"} problem={promise ? currencies.error : null} onClose={onClose}
    send={(values) => { const said = { requestId, partyId, date: dateText(values.date ?? new Date()), contact: values.contact || null, text: values.text, nextOn: values.nextOn ? dateText(values.nextOn) : null }; const base = { ...ledgerAudit.collections, companyId: company.id };
      return promise ? add({ ...base, domainEntitiesFinanceLedgerCreateFinancePromiseRequest: { ...said, amount: values.amount ?? 0, currencyId: values.currency?.value ?? "", promisedOn: dateText(values.promisedOn ?? new Date()) } }) : note({ ...base, domainEntitiesFinanceLedgerCreateFinanceCollectionNoteRequest: said }); }} />;
}

function ReminderForm({ company, partyId, name, draft, onClose }: { company: LedgerCompany; partyId: string; name: string; draft: ReminderDraft; onClose: () => void }) {
  const [prepare] = usePrepareReminderMutation(); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<ReminderFormValues>({ resolver: zodResolver(reminderFormSchema), defaultValues: { subject: draft.subject, body: draft.body } });
  const fields: WizardField<ReminderFormValues>[] = [{ type: InputTypes.TEXT, name: "subject", label: "Subject", required: true, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "body", label: "Text", required: true, rows: 14, className: "md:col-span-2" }];
  return <SaveDialog wide permissionKey={ledgerKeys.createReminder} title={`${draft.levelName} to ${name}`} description="Read it and change what you like. ORYX sends nothing: you print or copy it, send it yourself, and then record that it was sent." form={form} fields={fields} submitLabel="Prepare the reminder" done="Reminder prepared. Nothing was sent." onClose={onClose}
    send={(values) => prepare({ ...ledgerAudit.collections, companyId: company.id, domainEntitiesFinanceLedgerPrepareFinanceReminderRequest: { requestId, partyId, level: draft.level, ...values } })} />;
}

/** The text of a level, filled in for one customer. */
export function ReminderDialog({ company, partyId, name, level, onClose }: { company: LedgerCompany; partyId: string; name: string; level: number; onClose: () => void }) {
  const query = useReminderDraftQuery({ ...ledgerAudit.collections, companyId: company.id, partyId, level }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, reminderDraftSchema, "The reminder could not be read.");
  if (data && !query.isFetching) return <ReminderForm company={company} partyId={partyId} name={name} draft={data} onClose={onClose} />;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>Reminder to {name}</DialogTitle><DialogDescription>ORYX fills in the late invoices.</DialogDescription></DialogHeader>
    <DialogBody>{problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : <RowsSkeleton label="Loading the reminder" />}</DialogBody></DialogContent></Dialog>;
}

/** Records that a person sent a reminder outside ORYX. */
export function SentDialog({ company, reminder, onClose }: { company: LedgerCompany; reminder: Reminder; onClose: () => void }) {
  const [confirm] = useConfirmReminderMutation(); const form = useForm<SentFormValues>({ resolver: zodResolver(sentFormSchema), defaultValues: { sentOn: new Date(), sentHow: "" } });
  const fields: WizardField<SentFormValues>[] = [{ type: InputTypes.DATE, name: "sentOn", label: "Sent on", required: true, maxDate: daysAgo(0) }, { type: InputTypes.TEXT, name: "sentHow", label: "How and to whom", required: true, placeholder: "For example, by email to accounts" }];
  return <SaveDialog permissionKey={ledgerKeys.confirmReminder} title={`Was the ${reminder.levelName.toLowerCase()} sent?`} description={`Record it after you sent it to ${reminder.customer}. The next reminder counts its days from this day.`} form={form} fields={fields} submitLabel="Record as sent" done="Recorded as sent" onClose={onClose}
    send={(values) => confirm({ ...ledgerAudit.collections, companyId: company.id, id: reminder.id, domainEntitiesFinanceLedgerConfirmFinanceReminderRequest: { sentOn: dateText(values.sentOn ?? new Date()), sentHow: values.sentHow } })} />;
}

/** One reminder level and its text. */
export function LevelDialog({ company, level, next, onClose }: { company: LedgerCompany; level: ReminderLevel | null; next: number; onClose: () => void }) {
  const [save] = useSaveReminderLevelMutation();
  const form = useForm<LevelFormValues>({ resolver: zodResolver(levelFormSchema), defaultValues: level ?? { level: next, name: "", daysLate: Number.NaN, subject: "", body: "Dear {customer},\n\n{invoices}\n\nTotal: {total}\n\nKind regards,\n{company}", inUse: true } });
  const fields: WizardField<LevelFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true }, { type: InputTypes.NUMBER, name: "level", label: "Level", min: 1, max: 9, step: 1, required: true, disabled: level !== null }, { type: InputTypes.NUMBER, name: "daysLate", label: "Oldest invoice late by at least, in days", min: 0, max: 365, step: 1, required: true },
    { type: InputTypes.SWITCH, name: "inUse", label: "In use" }, { type: InputTypes.TEXT, name: "subject", label: "Subject", required: true, className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "body", label: "Text", required: true, rows: 10, className: "md:col-span-2", description: "ORYX fills in {customer}, {company}, {date}, {invoices} and {total}." },
  ];
  return <SaveDialog wide permissionKey={ledgerKeys.editLevels} title={level ? `Change ${level.name}` : "New reminder level"} description="Reminders that were prepared before keep their text." form={form} fields={fields} submitLabel="Save" done="Reminder level saved" onClose={onClose}
    send={(values) => save({ ...ledgerAudit.collections, companyId: company.id, domainEntitiesFinanceLedgerSaveFinanceReminderLevelRequest: { ...values, id: level?.id ?? null, version: level?.version ?? 0 } })} />;
}
