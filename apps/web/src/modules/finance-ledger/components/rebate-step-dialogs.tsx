import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveRebateAccrualMutation, useApproveRebateDifferenceMutation, useApproveRebateMutation, useClaimRebateMutation, useCreditRebateMutation, useDifferRebateMutation, useEndRebateMutation, useRebateAccrualPreviewQuery, useRecordRebateMutation, useRejectRebateAccrualMutation, useRejectRebateDifferenceMutation, useRejectRebateMutation } from "../api/ledger-api";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { accrualPreviewSchema, changeKind, changeTitle, claimFormSchema, creditFormSchema, differenceFormSchema, endFormSchema, lastDay, recordFormSchema, sized, type ClaimFormValues, type CreditFormValues, type DifferenceFormValues, type EndFormValues, type Rebate, type RebateChange, type RebateClaim, type RecordFormInput, type RecordFormValues } from "../lib/rebates";
import { statementAmount } from "../lib/statements";

interface StepProps { company: LedgerCompany; rebate: Rebate; onClose: () => void }

export function DecideRebateDialog({ company, rebate, approving, onClose }: StepProps & { approving: boolean }) {
  const [approve] = useApproveRebateMutation(); const [reject] = useRejectRebateMutation(); const base = { ...ledgerAudit.rebates, companyId: company.id, id: rebate.id };
  if (approving) return <ConfirmActionDialog title={`Approve ${rebate.name}?`} description="Purchases of these items on these days then count for it, and for no other agreement. The terms cannot change afterwards." confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveRebate} onClose={onClose} onConfirm={async () => {
    const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Agreement approved"); return null;
  }} />;
  return <ReasonDialog title={`Reject ${rebate.name}?`} description="Nothing counts for it. It can be entered again." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectRebate} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Agreement rejected"); return null;
  }} />;
}

export function EndRebateDialog({ company, rebate, onClose }: StepProps) {
  const permission = usePermissionAction(ledgerKeys.endRebate); const [end, ending] = useEndRebateMutation(); const [message, setMessage] = useState("");
  const form = useForm<EndFormValues>({ resolver: zodResolver(endFormSchema), defaultValues: { lastDay: null, reason: "" } });
  const [before, last] = [localDay(rebate.startDate), localDay(rebate.endDate)]; before.setDate(before.getDate() - 1); last.setDate(last.getDate() - 1);
  const fields: WizardField<EndFormValues>[] = [
    { type: InputTypes.DATE, name: "lastDay", label: "Last day that counts", required: true, minDate: before, maxDate: last, description: "The day before the first day means that nothing counts." }, { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.lastDay) return;
    setMessage("");
    const result = await end({ ...ledgerAudit.rebates, companyId: company.id, id: rebate.id, domainEntitiesFinanceLedgerEndFinanceRebateAgreementRequest: { lastDay: dateText(values.lastDay), reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Agreement ended"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`End ${rebate.name} early`} description="It cannot be opened again. What was recorded and claimed stays; record the rebate once more to bring it to what is still earned." form={form} fields={fields} columns="" submitLabel="End agreement" busy={ending.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** What the change would do, worked out by the server before anything is saved. */
function RecordPreview({ company, rebate, date, expected }: Omit<StepProps, "onClose"> & { date: Date; expected: number | null }) {
  const query = useRebateAccrualPreviewQuery({ ...ledgerAudit.rebates, companyId: company.id, id: rebate.id, date: dateText(date), ...(expected ? { expectedTotal: expected } : {}) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? accrualPreviewSchema.safeParse(query.currentData) : null, [query.currentData]);
  const money = (amount: number) => statementAmount(amount, rebate.currency.symbol); const show = "rounded-md bg-muted p-3 text-sm";
  if (query.error) return <p role="status" className={show}>{apiErrorMessage(query.error)}</p>;
  if (!parsed?.success) return <p role="status" className={show}>{parsed ? "The change could not be read." : "Working it out…"}</p>;
  const { counted, total, recordedBefore, amount, batches } = parsed.data;
  return <p role="status" className={show}>{sized(rebate, counted)} counts so far, which brings {money(total)}. {money(recordedBefore)} is recorded already. <strong>{amount === 0 && batches === 0 ? "Nothing would change." : `To record: ${money(amount)} on ${batches} ${batches === 1 ? "batch" : "batches"}.`}</strong></p>;
}

/** Records what the purchases bring. A step not reached yet counts only with a reason, and always with a second person. */
export function RecordRebateDialog({ company, rebate, onClose }: StepProps) {
  const permission = usePermissionAction(ledgerKeys.recordRebate); const [record, recording] = useRecordRebateMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const form = useForm<RecordFormInput, object, RecordFormValues>({ resolver: zodResolver(recordFormSchema), defaultValues: { date: dayInBooks(company), expected: null, reason: "" } });
  const [date, expected] = form.watch(["date", "expected"]); const over = Boolean(date && dateText(date) >= lastDay(rebate).slice(0, 10));
  const fields: WizardField<RecordFormInput>[] = [
    { type: InputTypes.DATE, name: "date", label: "At the end of", required: true, minDate: localDay(rebate.startDate) },
    { type: InputTypes.NUMBER, name: "expected", label: "The whole period will reach", min: 0, disabled: over, description: over ? "The period is over, so only what was bought counts." : "Leave empty to count only on steps that are reached already." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Why this can be counted on", required: Boolean(expected) && !over, className: "md:col-span-2", placeholder: "For example, orders already placed for the rest of the year" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await record({ ...ledgerAudit.rebates, companyId: company.id, id: rebate.id, domainEntitiesFinanceLedgerCreateFinanceRebateAccrualRequest: { requestId, date: dateText(values.date), ...(values.expected === null || over ? {} : { expectedTotal: values.expected }), ...(values.reason ? { reason: values.reason } : {}) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Change sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Record the rebate" description="Lowers the cost of the goods it was earned on, those still held and those already sold. Another person approves it." form={form} fields={fields} submitLabel="Send for approval" busy={recording.isLoading} message={message}
    onSubmit={(event) => void submit(event)} onClose={onClose} footnote={date ? <RecordPreview company={company} rebate={rebate} date={date} expected={over || !expected ? null : expected} /> : null} />;
}

export function ClaimRebateDialog({ company, rebate, onClose }: StepProps) {
  const permission = usePermissionAction(ledgerKeys.claimRebate); const [claim, claiming] = useClaimRebateMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const { claimable } = rebate.progress; const symbol = rebate.currency.symbol;
  const form = useForm<ClaimFormValues>({ resolver: zodResolver(claimFormSchema), defaultValues: { date: dayInBooks(company), amount: claimable || Number.NaN, note: "" } });
  const fields: WizardField<ClaimFormValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "Date of the claim", required: true, minDate: localDay(rebate.startDate) }, { type: InputTypes.NUMBER, name: "amount", label: `Amount${symbol ? ` (${symbol})` : ""}`, min: 0, required: true, description: `${formatMoney(claimable, symbol)} is earned, recorded and not claimed yet.` },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await claim({ ...ledgerAudit.rebates, companyId: company.id, id: rebate.id, domainEntitiesFinanceLedgerCreateFinanceRebateClaimRequest: { requestId, date: dateText(values.date), amount: values.amount, note: values.note } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Claim recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Claim the rebate" description={`ORYX numbers the claim and posts it. ${rebate.supplier} then has ${rebate.creditDays} ${rebate.creditDays === 1 ? "day" : "days"} to credit it.`} form={form} fields={fields} submitLabel="Claim" busy={claiming.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

type ClaimProps = Omit<StepProps, "rebate"> & { rebate: Rebate; claim: RebateClaim };
const onOrAfter = (company: LedgerCompany, day: string) => { const today = dayInBooks(company); const first = localDay(day); return today < first ? first : today; };

export function CreditRebateDialog({ company, rebate, claim, onClose }: ClaimProps) {
  const permission = usePermissionAction(ledgerKeys.creditRebate); const [credit, crediting] = useCreditRebateMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID()); const symbol = rebate.currency.symbol;
  const form = useForm<CreditFormValues>({ resolver: zodResolver(creditFormSchema), defaultValues: { date: onOrAfter(company, claim.date), document: "", amount: claim.open || Number.NaN } });
  const fields: WizardField<CreditFormValues>[] = [
    { type: InputTypes.TEXT, name: "document", label: "Number on the credit note", required: true }, { type: InputTypes.DATE, name: "date", label: "Date of the credit note", required: true, minDate: localDay(claim.date) },
    { type: InputTypes.NUMBER, name: "amount", label: `Amount${symbol ? ` (${symbol})` : ""}`, min: 0, required: true, description: `${formatMoney(claim.open, symbol)} of this claim is open.` },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await credit({ ...ledgerAudit.rebates, companyId: company.id, id: claim.id, domainEntitiesFinanceLedgerRecordFinanceRebateCreditRequest: { requestId, date: dateText(values.date), document: values.document, amount: values.amount } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Credit note recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Credit note for ${claim.document}`} description="It lowers what is owed to the supplier. Match it with their bills under open items." form={form} fields={fields} submitLabel="Record credit note" busy={crediting.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function DifferRebateDialog({ company, rebate, claim, onClose }: ClaimProps) {
  const permission = usePermissionAction(ledgerKeys.differRebate); const [differ, differing] = useDifferRebateMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID()); const symbol = rebate.currency.symbol;
  const form = useForm<DifferenceFormValues>({ resolver: zodResolver(differenceFormSchema), defaultValues: { less: "less", date: onOrAfter(company, claim.date), amount: claim.open || Number.NaN, reason: "" } });
  const fields: WizardField<DifferenceFormValues>[] = [
    { type: InputTypes.RADIO, name: "less", label: "The supplier gives", required: true, className: "md:col-span-2", options: [{ value: "less", label: "Less than was claimed: write the rest off" }, { value: "more", label: "More than was claimed: add it to the claim" }] },
    { type: InputTypes.DATE, name: "date", label: "Date", required: true, minDate: localDay(claim.date) }, { type: InputTypes.NUMBER, name: "amount", label: `Difference${symbol ? ` (${symbol})` : ""}`, min: 0, required: true, description: `${formatMoney(claim.open, symbol)} of this claim is open.` },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.date) return;
    setMessage("");
    const result = await differ({ ...ledgerAudit.rebates, companyId: company.id, id: claim.id, domainEntitiesFinanceLedgerCreateFinanceRebateDifferenceRequest: { requestId, date: dateText(values.date), amount: values.less === "less" ? -values.amount : values.amount, reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Difference sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Difference on ${claim.document}`} description="The goods that earned the rebate take the difference. Another person approves it." form={form} fields={fields} submitLabel="Send for approval" busy={differing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** One decision on a change. Recorded rebates and differences have keys of their own. */
export function DecideChangeDialog({ company, rebate, change, approving, onClose }: StepProps & { change: RebateChange; approving: boolean }) {
  const [approveRecord] = useApproveRebateAccrualMutation(); const [rejectRecord] = useRejectRebateAccrualMutation(); const [approveDifference] = useApproveRebateDifferenceMutation(); const [rejectDifference] = useRejectRebateDifferenceMutation();
  const base = { ...ledgerAudit.rebates, companyId: company.id, id: change.id }; const expected = change.kind === changeKind.expected; const amount = statementAmount(change.amount, rebate.currency.symbol);
  if (approving) return <ConfirmActionDialog title={`Approve ${amount}?`} description={`${changeTitle(change)}, ${ledgerDate(change.date)}. ORYX posts it to the goods it was earned on.${change.reason ? ` Reason given: ${change.reason}` : ""}`} confirmLabel="Approve and post" busyLabel="Posting…" destructive={false} require={expected ? ledgerKeys.approveRebateRecord : ledgerKeys.approveRebateDifference} onClose={onClose} onConfirm={async () => {
    const result = await (expected ? approveRecord(base) : approveDifference(base)); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Change posted"); return null;
  }} />;
  return <ReasonDialog title={`Reject ${amount}?`} description="Nothing is posted. It can be prepared again." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={expected ? ledgerKeys.rejectRebateRecord : ledgerKeys.rejectRebateDifference} onClose={onClose} onConfirm={async (reason) => {
    const body = { ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }; const result = await (expected ? rejectRecord(body) : rejectDifference(body)); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Change rejected"); return null;
  }} />;
}
