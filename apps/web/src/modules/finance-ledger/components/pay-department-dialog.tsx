import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useSavePayDepartmentMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { partsTotal, payDepartmentFormSchema, takesWorkCentre, type PayDepartment, type PayDepartmentFormValues, type PayrollSetup } from "../lib/payroll";

const noCentre = "none";

/** One department can be shared over accounts, such as production over its work centres. */
function PartsEditor({ form, setup }: { form: UseFormReturn<PayDepartmentFormValues>; setup: PayrollSetup }) {
  const parts = useFieldArray({ control: form.control, name: "parts", keyName: "rowId" });
  const values = form.watch("parts"); const errors = form.formState.errors.parts; const change = { shouldDirty: true, shouldValidate: form.formState.isSubmitted } as const; const total = partsTotal(values);
  return <section aria-label="Where its cost goes" className="space-y-2">
    <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-medium">Where its cost goes</h3><Button type="button" size="sm" variant="outline" disabled={parts.fields.length >= 20} onClick={() => parts.append({ accountId: "", workCentre: "", percent: Math.max(0, Number((100 - total).toFixed(2))) })}><Plus />Add part</Button></div>
    {parts.fields.map((row, index) => {
      const part = values[index]; if (!part) return null; const problem = errors?.[index]; const why = problem?.accountId?.message ?? problem?.percent?.message; const shared = takesWorkCentre(setup, part.accountId);
      return <div key={row.rowId}><div className="grid grid-cols-[minmax(0,1fr)_minmax(0,11rem)_5.5rem_2rem] items-center gap-2">
        <Select value={part.accountId} onValueChange={(value) => { form.setValue(`parts.${index}.accountId`, value, change); if (!takesWorkCentre(setup, value)) form.setValue(`parts.${index}.workCentre`, "", change); }}>
          <SelectTrigger size="sm" className="w-full min-w-0" aria-label={`Account of part ${index + 1}`} aria-invalid={Boolean(problem?.accountId)}><SelectValue placeholder="Account" /></SelectTrigger>
          <SelectContent>{setup.accounts.map((item) => <SelectItem key={item.id} value={item.id}>{item.number} {item.name}</SelectItem>)}</SelectContent></Select>
        {shared ? <Select value={part.workCentre || noCentre} onValueChange={(value) => form.setValue(`parts.${index}.workCentre`, value === noCentre ? "" : value, change)}>
          <SelectTrigger size="sm" className="w-full min-w-0" aria-label={`Work centre of part ${index + 1}`}><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value={noCentre}>No work centre</SelectItem>{setup.workCentres.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select> : <span />}
        <Input type="number" min={0} max={100} step="any" className="h-8 text-right" aria-label={`Percent of part ${index + 1}`} aria-invalid={Boolean(problem?.percent)} {...form.register(`parts.${index}.percent`, { valueAsNumber: true })} />
        <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove part ${index + 1}`} disabled={parts.fields.length <= 1} onClick={() => parts.remove(index)}><Trash2 /></Button></div>
        {why ? <p role="alert" className="text-xs text-destructive">{why}</p> : null}</div>;
    })}
    <p role="status" className={total === 100 ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>{total}% of 100%</p>
    {errors?.message ?? errors?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors?.message ?? errors?.root?.message}</p> : null}
  </section>;
}

export function PayDepartmentDialog({ company, setup, department, onClose }: { company: LedgerCompany; setup: PayrollSetup; department: PayDepartment | null; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editPayrollSetup); const [save, saving] = useSavePayDepartmentMutation(); const [message, setMessage] = useState("");
  const linked = department?.departmentId ? { value: department.departmentId, label: "The department linked now" } : null;
  const form = useForm<PayDepartmentFormValues>({ resolver: zodResolver(payDepartmentFormSchema), defaultValues: { name: department?.name ?? "", department: linked, isClosed: department?.isClosed ?? false,
    parts: department ? department.parts.map((part) => ({ accountId: part.accountId, workCentre: part.workCentre ?? "", percent: part.percent })) : [{ accountId: "", workCentre: "", percent: 100 }] } });
  const fields: WizardField<PayDepartmentFormValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true, description: "Write it like this on the sheet." },
    { type: InputTypes.SELECT, name: "department", label: "ORYX department", mode: "single", source: "sync", searchable: true, options: [...(linked ? [linked] : []), ...setup.unmapped.map((item) => ({ value: item.id, label: item.name }))], placeholder: "None, only for sheets", description: "So a payroll run from ORYX finds it." },
    ...(department ? [{ type: InputTypes.CHECKBOX, name: "isClosed", label: "Closed, no longer used" } satisfies WizardField<PayDepartmentFormValues>] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await save({ ...ledgerAudit.payrollSetup, companyId: company.id, domainEntitiesFinanceLedgerSaveFinancePayDepartmentRequest: { ...(department ? { id: department.id, version: department.version } : {}), name: values.name, departmentId: values.department?.value ?? null, isClosed: values.isClosed,
      parts: values.parts.map((part) => ({ accountId: part.accountId, percent: part.percent, workCentre: part.workCentre || null })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Department saved"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title={department ? `Edit ${department.name}` : "New department"} description="Pay and employer costs of its people go to these accounts. Labour of production goes to the labour account, so batches can take it at the approved rate." form={form} fields={fields} submitLabel="Save" busy={saving.isLoading}
    message={message} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={<PartsEditor form={form} setup={setup} />} />;
}
