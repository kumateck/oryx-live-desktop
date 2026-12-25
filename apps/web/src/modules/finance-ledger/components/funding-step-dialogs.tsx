import { useCallback, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { InputTypes as S } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useAcceptPapersMutation, useAcceptPapersWithDifferencesMutation, useLazyCreditShipmentsQuery, usePostLoanInterestMutation, usePostLoansMonthEndMutation, useReceivePapersMutation, useRefusePapersMutation } from "../api/ledger-api";
import { useFundingWrites } from "../hooks/use-funding";
import { acceptKey, monthEndSchema, plan, registers, sourceSchema, type Funding, type FundingTerms, type Register, type TradePapers } from "../lib/funding";
import { amountOf, answerFormSchema, closeFormSchema, dateOrNull, dayFormSchema, issueFormSchema, linesOf, papersFormSchema, planRows, progressFormSchema, termsFormSchema, type AnswerFormValues, type CloseFormValues, type DayFormValues, type PapersFormValues, type ProgressFormValues, type TermsFormValues } from "../lib/funding-forms";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys as k, localDay, type LedgerCompany } from "../lib/ledger";
import { PlanEditor } from "./plan-editor";

export interface FundingStepProps { company: LedgerCompany; register: Register; funding: Funding; onClose: () => void }
const count = (number: number) => number === 1 ? "1 loan" : `${number} loans`;

/** Approves or rejects a new record, or new terms for one. */
export function DecideFundingDialog({ company, register, funding, terms, approving, onClose }: FundingStepProps & { terms: FundingTerms | null; approving: boolean }) {
  const writes = useFundingWrites(register, company.id); const { keys } = register; const what = terms ? "new terms" : register.one;
  const about = `${funding.number}: ${formatMoney((terms ?? funding.current).amount, funding.currency.symbol)} until ${ledgerDate((terms ?? funding.current).endDate)}.`;
  if (approving) return <ConfirmActionDialog title={`Approve ${what}?`} description={`${about} ${terms && register !== registers.loans ? "The new terms count from the day the bank confirms them." : "It takes room of its facility from now on."}`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={terms ? keys.approveTerms : keys.approve} onClose={onClose} onConfirm={async () => {
    const result = terms ? await writes.approveTerms(funding.id, terms.id) : await writes.approve(funding.id); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Approved"); return null;
  }} />;
  return <ReasonDialog title={`Reject ${what}?`} description={about} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={terms ? keys.rejectTerms : keys.reject} onClose={onClose} onConfirm={async (reason) => {
    const result = terms ? await writes.rejectTerms(funding.id, terms.id, reason) : await writes.reject(funding.id, reason); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Rejected"); return null;
  }} />;
}

/** What the bank did: received the application, issued it, or confirmed new terms. */
export function BankProgressDialog({ company, register, funding, move, onClose }: FundingStepProps & { move: "apply" | "issue" | FundingTerms }) {
  const permission = usePermissionAction(register.keys.bankStep ?? register.keys.editTerms); const writes = useFundingWrites(register, company.id); const [message, setMessage] = useState("");
  const form = useForm<ProgressFormValues>({ resolver: zodResolver(move === "apply" ? progressFormSchema : issueFormSchema), defaultValues: { date: dayInBooks(company), reference: "" } });
  const fields: WizardField<ProgressFormValues>[] = [{ type: S.DATE, name: "date", label: move === "apply" ? "Sent on" : move === "issue" ? "Issued on" : "Confirmed on", required: true }, { type: S.TEXT, name: "reference", label: move === "issue" ? "Number the bank gave it" : move === "apply" ? "Number of the application" : "Number of the bank's advice", required: move !== "apply" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.date) return;
    setMessage(""); const body = { date: dateText(values.date), reference: values.reference || null };
    const result = move === "apply" ? await writes.apply(funding.id, body) : move === "issue" ? await writes.issue(funding.id, body) : await writes.confirmTerms(funding.id, move.id, body);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={move === "apply" ? "Sent to the bank" : move === "issue" ? "Issued by the bank" : "New terms confirmed by the bank"} description={`${funding.number}. ${move === "apply" ? "Nothing is owed yet." : move === "issue" ? "The bank now stands for it." : "From this day the new terms count. The old ones stay on record."}`}
    form={form} fields={fields} submitLabel="Record" busy={writes.busy} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function CloseFundingDialog({ company, register, funding, onClose }: FundingStepProps) {
  const permission = usePermissionAction(register.keys.close); const writes = useFundingWrites(register, company.id); const [message, setMessage] = useState("");
  const form = useForm<CloseFormValues>({ resolver: zodResolver(closeFormSchema), defaultValues: { date: dayInBooks(company), evidence: "" } });
  const fields: WizardField<CloseFormValues>[] = [{ type: S.DATE, name: "date", label: "Ended on", required: true }, { type: S.TEXT, name: "evidence", label: "Letter of the bank, or the reason", required: true }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.date) return;
    setMessage(""); const result = await writes.close(funding.id, { date: dateText(values.date), evidence: values.evidence });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Closed"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Close ${funding.number}?`} description="It gives its room in the facility back. Nothing may be owed or held by the bank any more." form={form} fields={fields} submitLabel="Close" busy={writes.busy} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function TermsDialog({ company, register, funding, onClose }: FundingStepProps) {
  const permission = usePermissionAction(register.keys.editTerms); const writes = useFundingWrites(register, company.id); const [message, setMessage] = useState("");
  const loan = register === registers.loans; const credit = register === registers.credits; const byHand = loan && !funding.revolving && funding.plan === plan.byHand; const now = funding.current;
  const form = useForm<TermsFormValues>({ resolver: zodResolver(termsFormSchema(loan, byHand, funding.variable)), defaultValues: { fromDate: dayInBooks(company), reason: "", amount: now.amount, endDate: localDay(now.endDate), rate: now.rate, referenceRate: now.referenceRate ?? "", tolerancePercent: now.tolerancePercent,
    latestShipmentOn: now.latestShipmentOn ? localDay(now.latestShipmentOn) : null, onDemand: now.onDemand, instalments: now.instalments.map((row) => ({ dueOn: localDay(row.dueOn), principal: row.principal })) } });
  const fields: WizardField<TermsFormValues>[] = [
    { type: S.DATE, name: "fromDate", label: "First day of the new terms", required: true }, { type: S.NUMBER, name: "amount", label: "Amount", min: 0, step: 0.01, required: true }, { type: S.DATE, name: "endDate", label: loan ? "Last day" : "Expires", required: true },
    ...(loan ? [{ type: S.NUMBER, name: "rate", label: "Interest a year, in percent", min: 0, step: 0.000001 } satisfies WizardField<TermsFormValues>, ...(funding.variable ? [{ type: S.TEXT, name: "referenceRate", label: "Reference rate and margin", required: true } satisfies WizardField<TermsFormValues>] : []), { type: S.CHECKBOX, name: "onDemand", label: "The lender can ask for it back at any time" } satisfies WizardField<TermsFormValues>] : []),
    ...(credit ? [{ type: S.NUMBER, name: "tolerancePercent", label: "Tolerance, in percent", min: 0, max: 50, step: 0.01 } satisfies WizardField<TermsFormValues>, { type: S.DATE, name: "latestShipmentOn", label: "Latest day of shipment" } satisfies WizardField<TermsFormValues>] : []),
    { type: S.TEXTAREA, name: "reason", label: "Reason", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.fromDate || !values.endDate) return;
    setMessage(""); const result = await writes.changeTerms(funding.id, { fromDate: dateText(values.fromDate), amount: amountOf(values.amount), endDate: dateText(values.endDate), rate: amountOf(values.rate), referenceRate: values.referenceRate || null, onDemand: values.onDemand, tolerancePercent: amountOf(values.tolerancePercent),
      latestShipmentOn: dateOrNull(values.latestShipmentOn), instalments: byHand ? planRows(values.instalments) : [], reason: values.reason });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("New terms sent for approval"); onClose();
  });
  const problem = form.formState.errors.instalments;
  return <FormDialog allowed={permission.allowed} title="Change the terms" description={`${funding.number}. ${loan ? "Another person approves them. What is already in the books stays." : "Another person approves them, and then the bank confirms them. Until then the old terms count."}`} form={form} fields={fields} submitLabel="Send for approval" busy={writes.busy} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={byHand ? <PlanEditor rows={form.watch("instalments")} message={problem?.message ?? problem?.root?.message} onChange={(rows) => form.setValue("instalments", rows, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })} /> : null} />;
}

function DayDialog({ company, title, description, submitLabel, run, onClose }: { company: LedgerCompany; title: string; description: string; submitLabel: string; run: (day: string) => Promise<string | null>; onClose: () => void }) {
  const permission = usePermissionAction(k.postInterest); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const today = dayInBooks(company);
  const form = useForm<DayFormValues>({ resolver: zodResolver(dayFormSchema), defaultValues: { date: new Date(today.getFullYear(), today.getMonth(), 0) < localDay(company.firstDate) ? today : new Date(today.getFullYear(), today.getMonth(), 0) } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.date) return;
    setMessage(""); setBusy(true); const refused = await run(dateText(values.date)); setBusy(false);
    if (refused) setMessage(refused); else onClose();
  });
  return <FormDialog allowed={permission.allowed} title={title} description={description} form={form} fields={[{ type: S.DATE, name: "date", label: "Up to and with", required: true }]} columns="" submitLabel={submitLabel} busy={busy} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
export function InterestDialog({ company, funding, onClose }: FundingStepProps) {
  const [post] = usePostLoanInterestMutation();
  return <DayDialog company={company} title="Post interest" description={`${funding.number}. ${funding.interestThrough ? `Interest is in the books through ${ledgerDate(funding.interestThrough)}. ` : ""}A day already posted is never posted again.`} submitLabel="Post" onClose={onClose} run={async (through) => {
    const result = await post({ ...ledgerAudit.loans, companyId: company.id, id: funding.id, domainEntitiesFinanceLedgerAccrueFinanceInterestRequest: { through } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Interest posted"); return null;
  }} />;
}
export function MonthEndDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const [post] = usePostLoansMonthEndMutation();
  return <DayDialog company={company} title="Post the month end of all loans" description="Posts the interest and fees of every running loan up to this day, and splits what is owed into a year and later. Running it again posts nothing twice." submitLabel="Post" onClose={onClose} run={async (through) => {
    const result = await post({ ...ledgerAudit.loans, companyId: company.id, domainEntitiesFinanceLedgerAccrueFinanceInterestRequest: { through } }); if ("error" in result) return apiErrorMessage(result.error);
    const made = monthEndSchema.safeParse(result.data); toast.success(!made.success ? "Month end posted" : made.data.interest + made.data.split === 0 ? "Everything was already posted" : `Interest posted for ${count(made.data.interest)}, split by due date for ${count(made.data.split)}`); return null;
  }} />;
}

export function ReceivePapersDialog({ company, funding, onClose }: FundingStepProps) {
  const permission = usePermissionAction(k.receivePapers); const [receive, receiving] = useReceivePapersMutation(); const [find] = useLazyCreditShipmentsQuery(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<PapersFormValues>({ resolver: zodResolver(papersFormSchema), defaultValues: { reference: "", receivedOn: dayInBooks(company), amount: null, shipment: null, differences: "" } });
  const loadOptions = useCallback<SelectLoader>(async (search, _page, signal) => {
    const request = find({ ...ledgerAudit.credits, companyId: company.id, id: funding.id, ...(search ? { searchQuery: search } : {}) }); signal.addEventListener("abort", () => request.abort(), { once: true });
    return { options: sourceSchema.parse(await request.unwrap()).map((item) => ({ value: item.id, label: [item.code, item.supplier].filter(Boolean).join(" · ") })), hasNext: false, hasPrevious: false };
  }, [company.id, find, funding.id]);
  const fields: WizardField<PapersFormValues>[] = [
    { type: S.TEXT, name: "reference", label: "Number of the bank's advice", required: true }, { type: S.DATE, name: "receivedOn", label: "Arrived on", required: true }, { type: S.NUMBER, name: "amount", label: `Amount, in ${funding.currency.symbol ?? funding.currency.name ?? ""}`, min: 0, step: 0.01, required: true },
    { type: S.SELECT, name: "shipment", label: "Shipment", mode: "single", source: "async", loadOptions, placeholder: "Not linked" }, { type: S.TEXTAREA, name: "differences", label: "Where they differ from the credit, one on each line", description: "Leave this empty when everything is right." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.receivedOn) return;
    setMessage(""); const result = await receive({ ...ledgerAudit.credits, companyId: company.id, id: funding.id, domainEntitiesFinanceLedgerReceiveFinanceDocumentsRequest: { requestId, reference: values.reference, receivedOn: dateText(values.receivedOn), amount: amountOf(values.amount), shipmentId: values.shipment?.value ?? null, differences: linesOf(values.differences) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Papers recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Papers from the bank" description={funding.papers.length ? `${funding.number} asks for: ${funding.papers.join(", ")}.` : `${funding.number}. Compare them with the terms of the credit.`} form={form} fields={fields} submitLabel="Record papers" busy={receiving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function AnswerPapersDialog({ company, funding, papers, refusing, onClose }: FundingStepProps & { papers: TradePapers; refusing: boolean }) {
  const differs = papers.differences.length > 0; const permission = usePermissionAction(refusing ? k.refusePapers : acceptKey(papers)); const [accept, accepting] = useAcceptPapersMutation(); const [acceptAnyway, acceptingAnyway] = useAcceptPapersWithDifferencesMutation(); const [refuse, refusingNow] = useRefusePapersMutation(); const [message, setMessage] = useState("");
  const schema = useMemo(() => answerFormSchema(refusing, differs), [refusing, differs]); const today = dayInBooks(company); const due = new Date(today.getFullYear(), today.getMonth(), today.getDate() + funding.deferredDays);
  const form = useForm<AnswerFormValues>({ resolver: zodResolver(schema), defaultValues: { date: today, dueOn: refusing ? null : due, reason: "" } });
  const fields: WizardField<AnswerFormValues>[] = [{ type: S.DATE, name: "date", label: "Answered on", required: true }, ...(refusing ? [] : [{ type: S.DATE, name: "dueOn", label: "The bank must be paid on", required: true } satisfies WizardField<AnswerFormValues>]), { type: S.TEXTAREA, name: "reason", label: refusing || differs ? "Reason" : "Note", required: refusing || differs }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.date) return;
    setMessage(""); const request = { ...ledgerAudit.credits, companyId: company.id, id: funding.id, documentsId: papers.id, domainEntitiesFinanceLedgerAnswerFinanceDocumentsRequest: { date: dateText(values.date), dueOn: dateOrNull(values.dueOn), reason: values.reason || null } };
    const result = refusing ? await refuse(request) : differs ? await acceptAnyway(request) : await accept(request);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(refusing ? "Papers refused" : "Papers accepted"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`${refusing ? "Refuse" : differs ? "Accept with differences" : "Accept"} papers ${papers.reference}?`} form={form} fields={fields} submitLabel={refusing ? "Refuse" : "Accept"} busy={accepting.isLoading || acceptingAnyway.isLoading || refusingNow.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    description={`${formatMoney(papers.amount, funding.currency.symbol)}. ${refusing ? "The bank is not paid for them." : funding.deferredDays ? "The company then owes the bank instead of the supplier." : "They can then be paid."}`}
    footnote={differs ? <div className="rounded-md bg-muted p-2 text-sm"><p className="font-medium">They differ from the credit:</p><ul className="list-disc pl-5">{papers.differences.map((item) => <li key={item}>{item}</li>)}</ul></div> : null} />;
}
