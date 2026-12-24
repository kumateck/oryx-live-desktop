import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useApprovePaymentRunMutation, useCheckPaymentFileMutation, useMakePaymentFileMutation, useSendPaymentsMutation } from "../api/bank-api";
import { cheque } from "../lib/bank";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { checkFormSchema, fileCheckSchema, fileFormats, formatFormSchema, paymentFileSchema, type CheckFormValues, type FormatFormValues, type Payment, type PaymentRun } from "../lib/payments";
import { saveTextFile } from "../lib/save-text-file";

interface DialogProps { company: LedgerCompany; run: PaymentRun; onClose: () => void }
export const paymentName = (payment: Payment) => `${payment.party}, ${formatMoney(payment.amount, payment.currency.symbol)}`;

const approveSchema = z.object({ leaveOut: z.object({ value: z.string(), label: z.string() }).array(), reason: z.string().trim().max(500, "Keep this within 500 characters") })
  .refine((value) => !value.leaveOut.length || value.reason !== "", { path: ["reason"], message: "Say why these are left out" });
type ApproveValues = z.infer<typeof approveSchema>;
/** Approves the run. A payment that should not go is left out, and its bills are free again. */
export function ApproveRunDialog({ company, run, onClose }: DialogProps) {
  const permission = usePermissionAction(ledgerKeys.approvePayments); const [approve, approving] = useApprovePaymentRunMutation(); const [message, setMessage] = useState("");
  const form = useForm<ApproveValues>({ resolver: zodResolver(approveSchema), defaultValues: { leaveOut: [], reason: "" } });
  const some = form.watch("leaveOut").length > 0;
  const fields: WizardField<ApproveValues>[] = [
    { type: InputTypes.SELECT, name: "leaveOut", label: "Leave out", mode: "multiple", source: "sync", wrapSelectedLabels: true, options: run.lines.map((line) => ({ value: line.id, label: paymentName(line) })), placeholder: "None: approve all" },
    ...(some ? [{ type: InputTypes.TEXTAREA, name: "reason", label: "Why they are left out", required: true } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (values.leaveOut.length === run.lines.length) { setMessage("This leaves nothing to pay. Reject the run instead."); return; }
    setMessage("");
    const result = await approve({ ...ledgerAudit.payments, companyId: company.id, id: run.id, domainEntitiesFinanceLedgerApproveFinancePaymentRunRequest: { leaveOut: values.leaveOut.map((item) => item.value), reason: values.leaveOut.length ? values.reason : null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payments approved"); onClose();
  });
  const warned = run.lines.filter((line) => line.warning);
  return <FormDialog allowed={permission.allowed} title="Approve these payments?" description="Compare each supplier and amount with the bill. Approved payments can go to the bank." form={form} fields={fields} columns="" submitLabel="Approve" busy={approving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={warned.length ? <ul className="space-y-1 text-sm text-destructive">{warned.map((line) => <li key={line.id}>{line.party}: {line.warning}</li>)}</ul> : null} />;
}

/** Makes the file for the bank once. The person gives it to the bank; ORYX has no connection to one. */
export function PaymentFileDialog({ company, run, onClose }: DialogProps) {
  const permission = usePermissionAction(ledgerKeys.exportPaymentFile); const [make, making] = useMakePaymentFileMutation(); const [message, setMessage] = useState("");
  const again = run.fileFormat !== null; const known = fileFormats.find((item) => item.value === String(run.fileFormat ?? run.accountFileFormat));
  const form = useForm<FormatFormValues>({ resolver: zodResolver(formatFormSchema), defaultValues: { format: known ?? null } });
  const fields: WizardField<FormatFormValues>[] = known ? [{ type: InputTypes.LABEL, id: "format", label: "Format", text: again ? known.label : `${known.value === "0" ? "CSV" : "ISO 20022 (pain.001)"}, as this bank account is set up` }] : [{ type: InputTypes.SELECT, name: "format", label: "Format", mode: "single", source: "sync", options: fileFormats, required: true, placeholder: "What your bank reads" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await make({ ...ledgerAudit.payments, companyId: company.id, id: run.id, domainEntitiesFinanceLedgerMakeFinancePaymentFileRequest: known ? {} : { format: values.format?.value === "0" ? 0 : 1 } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const file = paymentFileSchema.safeParse(result.data); if (!file.success) { setMessage("The file could not be read. Download it again."); return; }
    saveTextFile(file.data.fileName, file.data.content); toast.success("Payment file saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={again ? "Download the payment file again" : "Make the payment file"} description={again ? "This is the same file as before. Do not give it to the bank twice." : "The approved payments are marked as with the bank. Give the file to the bank yourself, once, and delete it afterwards: it holds full account numbers."}
    form={form} fields={fields} columns="" submitLabel={again ? "Download again" : "Make the file"} busy={making.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** Finds out whether a file was changed after ORYX made it, as by a virus that swaps account numbers. */
export function CheckFileDialog({ company, run, onClose }: DialogProps) {
  const permission = usePermissionAction(ledgerKeys.exportPaymentFile); const [check, checking] = useCheckPaymentFileMutation(); const [message, setMessage] = useState(""); const [same, setSame] = useState<boolean | null>(null);
  const form = useForm<CheckFormValues>({ resolver: zodResolver(checkFormSchema), defaultValues: { file: null } });
  const fields: WizardField<CheckFormValues>[] = [{ type: InputTypes.UPLOAD, name: "file", label: "The file you are about to give to the bank", mode: "single", accept: ".xml,.csv,.txt", required: true }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.file) return;
    setMessage(""); setSame(null);
    const result = await check({ ...ledgerAudit.payments, companyId: company.id, id: run.id, domainEntitiesFinanceLedgerCheckFinancePaymentFileRequest: { fileContent: await values.file.text() } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const read = fileCheckSchema.safeParse(result.data); if (!read.success) { setMessage("The answer could not be read. Try again."); return; }
    setSame(read.data.same);
  });
  return <FormDialog allowed={permission.allowed} title="Check the payment file" description="Compares the file with the one ORYX made. The file is not kept." form={form} fields={fields} columns="" submitLabel="Check" busy={checking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={same === null ? null : same ? <p role="status" className="rounded-md bg-muted p-3 text-sm font-medium">This is exactly the file ORYX made.</p> : <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">This file is different. Do not give it to the bank. Download it again, and find out who changed it.</p>} />;
}

const sendSchema = (needed: boolean) => z.object({ payments: z.object({ id: z.string(), reference: z.string().trim().max(100, "Keep this within 100 characters").refine((value) => !needed || value !== "", "Enter the cheque number") }).array() });
type SendValues = z.infer<ReturnType<typeof sendSchema>>;
/** For cheques, and for payments entered by hand in the bank's own page. */
export function SendPaymentsDialog({ company, run, payments, onClose }: DialogProps & { payments: Payment[] }) {
  const permission = usePermissionAction(ledgerKeys.sendPayment); const [send, sending] = useSendPaymentsMutation(); const [message, setMessage] = useState(""); const byCheque = run.method === cheque;
  const form = useForm<SendValues>({ resolver: zodResolver(sendSchema(byCheque)), defaultValues: { payments: payments.map((payment) => ({ id: payment.id, reference: "" })) } });
  const fields: WizardField<SendValues>[] = payments.map((payment, index) => ({ type: InputTypes.TEXT, name: `payments.${index}.reference`, label: `${byCheque ? "Cheque number" : "Reference"} for ${paymentName(payment)}`, required: byCheque }));
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await send({ ...ledgerAudit.payments, companyId: company.id, id: run.id, domainEntitiesFinanceLedgerSendFinancePaymentsRequest: { payments: values.payments.map((item) => ({ id: item.id, reference: item.reference || null })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(byCheque ? "Cheques recorded" : "Payments marked as with the bank"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={byCheque ? "Record the cheques" : "Mark as with the bank"} description={byCheque ? "Enter the number of each cheque you hand over." : "Use this only when you entered the payments at the bank yourself, without a file."} form={form} fields={fields} submitLabel="Save" busy={sending.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
