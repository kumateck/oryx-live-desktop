import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useUploadPayrollSheetMutation } from "../api/payroll-sheets-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { usePayrollTemplate } from "../hooks/use-payroll-template";
import { currencyName, dateText, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { payrollKind, payrollKindOptions, payrollPath, sheetFormSchema, type Payroll, type SheetFormValues, type UploadAnswer } from "../lib/payroll";

/** What to correct in the file. The server never repeats what a row says. */
function RowErrors({ errors }: { errors: UploadAnswer["errors"] }) {
  return <div role="alert" className="space-y-1"><p className="text-sm text-destructive">Nothing was saved. Correct {errors.length === 1 ? "this" : `these ${errors.length}`} in the file and choose it again.</p>
    <div className="max-h-48 overflow-y-auto rounded-lg border"><Table aria-label="Errors in the file" className="table-fixed"><TableHeader><TableRow><TableHead className="w-16">Row</TableHead><TableHead className="w-32">Column</TableHead><TableHead>What is wrong</TableHead></TableRow></TableHeader>
      <TableBody>{errors.map((error, index) => <TableRow key={`${error.row}:${error.column ?? ""}:${index}`}><TableCell>{error.row || "–"}</TableCell><TableCell>{error.column ?? "–"}</TableCell><TableCell className="whitespace-normal break-words">{error.problem}</TableCell></TableRow>)}</TableBody></Table></div></div>;
}

/** Totals from a payroll run outside ORYX, or a correction of a payroll that is in the books. */
export function PayrollSheetDialog({ company, corrects, onClose }: { company: LedgerCompany; corrects: Payroll | null; onClose: () => void }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.uploadPayrollSheet);
  const currencies = useLedgerCurrencies(); const template = usePayrollTemplate(company); const [upload, uploading] = useUploadPayrollSheetMutation();
  const [message, setMessage] = useState(""); const [errors, setErrors] = useState<UploadAnswer["errors"]>([]); const [requestId] = useState(() => crypto.randomUUID());
  const currency = corrects?.currency ?? company.ledgerCurrency;
  const form = useForm<SheetFormValues>({ resolver: zodResolver(sheetFormSchema), defaultValues: { kind: corrects ? { value: String(payrollKind.correction), label: "Correction" } : payrollKindOptions[0], reference: "", staffGroup: corrects?.staffGroup ?? "All staff",
    start: corrects ? localDay(corrects.periodStart) : null, end: corrects ? localDay(corrects.periodEnd) : null, payDate: null, currency: { value: currency.id, label: currencyName(currency) }, people: Number.NaN, netPay: Number.NaN, file: null } });
  const fields: WizardField<SheetFormValues>[] = [
    ...(corrects ? [] : [{ type: InputTypes.SELECT, name: "kind", label: "Kind", mode: "single", source: "sync", options: [...payrollKindOptions], required: true } satisfies WizardField<SheetFormValues>]),
    { type: InputTypes.TEXT, name: "reference", label: "Payroll number", required: true, placeholder: "For example, PR-2026-01" },
    { type: InputTypes.TEXT, name: "staffGroup", label: "Who is on it", required: true, disabled: Boolean(corrects) },
    { type: InputTypes.DATE, name: "start", label: "First day", required: true }, { type: InputTypes.DATE, name: "end", label: "Last day", required: true, description: "The entry is dated on this day." },
    { type: InputTypes.DATE, name: "payDate", label: "Day staff are paid", required: true },
    { type: InputTypes.SELECT, name: "currency", label: "Staff are paid in", mode: "single", source: "sync", options: currencies.options, required: true, disabled: Boolean(corrects) },
    { type: InputTypes.NUMBER, name: "people", label: "People on this payroll", min: 1, step: 1, required: true },
    { type: InputTypes.NUMBER, name: "netPay", label: "Net pay in the payroll report", required: true, description: corrects ? "Below zero when the correction lowers pay." : "The file must come to the same amount." },
    { type: InputTypes.UPLOAD, name: "file", label: "Filled template", mode: "single", accept: ".xlsx", maxSizeBytes: 1_000_000, required: true, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.kind || !values.start || !values.end || !values.payDate || !values.currency || !values.file) return;
    setMessage(""); setErrors([]);
    const result = await upload({ companyId: company.id, requestId, kind: Number(values.kind.value), reference: values.reference, staffGroup: values.staffGroup, periodStart: dateText(values.start), periodEnd: dateText(values.end), payDate: dateText(values.payDate),
      currencyId: values.currency.value, people: values.people, netPay: values.netPay, correctsId: corrects?.id ?? null, file: values.file });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    // A file changed after it was chosen cannot be sent again, so the corrected one is chosen anew.
    if (!result.data.id) { setErrors(result.data.errors); form.setValue("file", null); return; }
    toast.success("Payroll sent for approval"); onClose(); void navigate(payrollPath(result.data.id, company.id));
  });
  return <FormDialog wide allowed={permission.allowed} title={corrects ? `Correct payroll ${corrects.reference}` : "Upload payroll totals"} form={form} fields={fields} submitLabel="Send for approval" busy={uploading.isLoading} message={message || (currencies.error ?? "")}
    description={corrects ? "Upload only the differences. Below zero lowers an amount. Another person approves it." : "Totals for each department and pay item. Another person approves it before it is posted."} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={<div className="space-y-3"><div className="flex flex-wrap items-center gap-3 text-sm"><Button type="button" size="sm" variant="outline" disabled={template.busy || !permission.allowed} onClick={() => void template.save()}>{template.busy ? <Spinner /> : <Download />}Download the template</Button>
      <span className="min-w-0 flex-1 text-muted-foreground">Never put names, staff numbers or the pay of one person in the file. ORYX keeps only the totals, not the file.</span></div>
      {errors.length ? <RowErrors errors={errors} /> : null}</div>} />;
}
