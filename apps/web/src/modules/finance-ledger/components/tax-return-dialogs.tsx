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
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useApproveTaxReturnMutation, useCreateTaxPaymentMutation, usePrepareTaxReturnMutation, useRecordTaxFilingMutation, useRejectTaxReturnMutation, useTaxPreviewQuery, useTaxReturnKindsQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerDate, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { lastMonth, leftToPay, monthEnd, paymentKinds, returnKindSchema, taxPreviewSchema, type TaxFigures, type TaxReturn } from "../lib/tax";
import { dayOf, evidenceSchema, numberOf, paymentNumbers, paymentSchema, prepareReturnSchema, type EvidenceValues, type PaymentValues, type PrepareReturnValues } from "../lib/tax-forms";
import { ProblemNote } from "./ledger-frame";

interface ReturnStep { company: LedgerCompany; item: TaxReturn; onClose: () => void }
export const monthOf = (day: string) => localDay(day).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export function ReturnFigures({ figures, symbol }: { figures: TaxFigures; symbol: string | null }) {
  const row = (name: string, amount: number, strong = false) => <div className={strong ? "flex justify-between gap-4 border-t pt-1 font-medium" : "flex justify-between gap-4"}><dt>{name}</dt><dd className="tabular-nums">{statementAmount(amount, symbol)}</dd></div>;
  return <dl aria-label="Figures of the return" className="space-y-1 rounded-lg border bg-muted/50 p-3 text-sm">{row("Tax charged or kept back", figures.charged)}{figures.claimed ? row("Claimed on purchases", -figures.claimed) : null}{figures.withheld ? row("Kept back by customers", -figures.withheld) : null}
    {row(figures.due < 0 ? "Credit for the next return" : "To pay", Math.abs(figures.due), true)}
    {figures.lost ? <p className="text-xs text-muted-foreground">{statementAmount(figures.lost, symbol)} of shared purchase tax cannot be claimed: {statementAmount(figures.taxableSales, symbol)} of {statementAmount(figures.allSales, symbol)} sales are taxable.</p> : null}
    {figures.expired ? <p className="text-xs text-muted-foreground">{statementAmount(figures.expired, symbol)} came too late to claim and becomes a cost.</p> : null}<p className="text-xs text-muted-foreground">Due on {ledgerDate(figures.dueDate)}.</p></dl>;
}

export function PrepareReturnDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createTaxReturn); const [prepare, preparing] = usePrepareTaxReturnMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const kinds = useTaxReturnKindsQuery({ ...ledgerAudit.taxReturns, companyId: company.id }); const options = useMemo(() => { const parsed = returnKindSchema.array().safeParse(kinds.data ?? []); return (parsed.success ? parsed.data : []).map((item) => ({ value: item.key, label: item.name })); }, [kinds.data]);
  const form = useForm<PrepareReturnValues>({ resolver: zodResolver(prepareReturnSchema), defaultValues: { kind: null, month: lastMonth() } }); const { kind, month } = form.watch(); const symbol = company.taxCurrency?.symbol ?? null;
  const preview = useTaxPreviewQuery({ ...ledgerAudit.taxReturns, companyId: company.id, kind: kind?.value ?? "", month: `${month}-01` }, { skip: !kind || !month, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => preview.currentData ? taxPreviewSchema.safeParse(preview.currentData) : null, [preview.currentData]); const work = kind && parsed?.success ? parsed.data : null;
  const fields: WizardField<PrepareReturnValues>[] = [{ type: InputTypes.SELECT, name: "kind", label: "Return", mode: "single", source: "sync", options, required: true, placeholder: kinds.isLoading ? "Loading…" : "Choose a return" }, { type: InputTypes.MONTH, name: "month", label: "Month", required: true, minMonth: company.firstDate.slice(0, 7), maxMonth: company.lastDate.slice(0, 7) }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.kind || !work) return; setMessage("");
    const result = await prepare({ ...ledgerAudit.taxReturns, companyId: company.id, domainEntitiesFinanceLedgerPrepareFinanceTaxReturnRequest: { requestId, return: values.kind.value, month: `${values.month}-01`, entryDate: monthEnd(values.month) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Return sent for approval"); onClose();
  });
  const problem = kinds.error ? apiErrorMessage(kinds.error) : preview.error ? apiErrorMessage(preview.error) : parsed && !parsed.success ? "The figures could not be read." : null;
  return <FormDialog allowed={permission.allowed && Boolean(work)} title="Prepare a return" description="It takes every posted tax up to the last day of the month that no return took yet." form={form} fields={fields} submitLabel="Send for approval" busy={preparing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={problem ? <ProblemNote message={problem} /> : preview.isFetching ? <div role="status" aria-label="Loading the figures"><Skeleton className="h-28 w-full" /></div> : work ? <><ReturnFigures figures={work} symbol={symbol} />
      {work.withoutInvoice ? <p role="status" className="text-sm text-amber-700 dark:text-amber-400">{work.withoutInvoice === 1 ? "1 purchase tax has" : `${work.withoutInvoice} purchase taxes have`} no invoice number, so {statementAmount(work.withoutInvoiceAmount, symbol)} is not claimed yet.</p> : null}</> : null} />;
}

export function DecideReturnDialog({ company, item, approving, onClose }: ReturnStep & { approving: boolean }) {
  const [approve] = useApproveTaxReturnMutation(); const [reject] = useRejectTaxReturnMutation(); const base = { ...ledgerAudit.taxReturns, companyId: company.id, id: item.id }; const name = `${item.name}, ${monthOf(item.fromDate)}`;
  if (approving) return <ConfirmActionDialog title={`Approve ${name}?`} description={`${item.due < 0 ? "Credit" : "To pay"}: ${statementAmount(Math.abs(item.due), company.taxCurrency?.symbol ?? null)}. No more tax of this return can then be posted in that month.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveTaxReturn} onClose={onClose} onConfirm={async () => {
    const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success("Return approved"); return null;
  }} />;
  return <ReasonDialog title={`Reject ${name}?`} description="It can then be prepared again." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectTaxReturn} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Return rejected"); return null;
  }} />;
}

export function FilingDialog({ company, item, onClose }: ReturnStep) {
  const permission = usePermissionAction(ledgerKeys.recordTaxFiling); const [record, recording] = useRecordTaxFilingMutation(); const [message, setMessage] = useState("");
  const form = useForm<EvidenceValues>({ resolver: zodResolver(evidenceSchema), defaultValues: { evidence: "", date: null } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } setMessage("");
    const result = await record({ ...ledgerAudit.taxReturns, companyId: company.id, id: item.id, domainEntitiesFinanceLedgerRecordFinanceTaxFilingRequest: { reference: values.evidence, date: dayOf(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Filing recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Record the filing" description={`${item.name}, ${monthOf(item.fromDate)}. File it with the tax office yourself first. This cannot change afterwards.`} form={form} fields={[{ type: InputTypes.TEXT, name: "evidence", label: "Number from the tax office", required: true }, { type: InputTypes.DATE, name: "date", label: "Filed on", required: true, maxDate: new Date() }]}
    submitLabel="Save" busy={recording.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** Money a person already paid at the bank. ORYX moves none. */
export function PaymentDialog({ company, returns, item, onClose }: { company: LedgerCompany; returns: readonly TaxReturn[]; item: TaxReturn | null; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createTaxPayment); const [pay, paying] = useCreateTaxPaymentMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID()); const symbol = company.taxCurrency?.symbol ?? null;
  const open = returns.filter((one) => leftToPay(one) > 0).map((one) => ({ value: one.id, label: `${one.name}, ${monthOf(one.fromDate)}: ${statementAmount(leftToPay(one), symbol)}` }));
  const form = useForm<PaymentValues>({ resolver: zodResolver(paymentSchema), defaultValues: { kind: paymentKinds[item ? 0 : 1], return: open.find((one) => one.value === item?.id) ?? null, date: null, amount: item ? leftToPay(item) : null, reference: "" } }); const kind = numberOf(paymentNumbers, form.watch("kind"));
  const fields: WizardField<PaymentValues>[] = [{ type: InputTypes.SELECT, name: "kind", label: "What was paid", mode: "single", source: "sync", options: paymentKinds, required: true },
    ...(kind === 0 ? [{ type: InputTypes.SELECT, name: "return", label: "Return", mode: "single", source: "sync", options: open, required: true, placeholder: open.length ? "Choose a return" : "No return is left to pay" } as const] : []),
    { type: InputTypes.DATE, name: "date", label: "Paid on", required: true, minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate) }, { type: InputTypes.NUMBER, name: "amount", label: `Amount${symbol ? `, ${symbol}` : ""}`, required: true, min: 0 }, { type: InputTypes.TEXT, name: "reference", label: "Receipt number", required: true }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (kind === undefined || values.amount === null) return; setMessage("");
    const result = await pay({ ...ledgerAudit.taxReturns, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceTaxPaymentRequest: { requestId, kind, returnId: kind === 0 ? values.return?.value ?? null : null, date: dayOf(values.date), amount: values.amount, reference: values.reference } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Payment sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Record a tax payment" description="Pay at the bank first. This only writes it in the books, after another person approves the entry." form={form} fields={fields} submitLabel="Send for approval" busy={paying.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
