import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { FormWizard } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { compensationApi, type PayDesignation } from "../api/compensation-api";
import { salaryDefaults, salaryPayload, salarySchema, type SalaryValues } from "../schemas/editor-schema";
import { AllowanceFields } from "./allowances-fields";

export function DesignationPay() {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState("");
  const query = compensationApi.useDesignationPayQuery(undefined, { skip: !open });
  const rows = query.currentData ?? [];
  const selected = rows.find(row => row.id === id);
  const options = rows.map(row => ({ value: row.id, label: row.name }));
  return <section className="space-y-3">
    <Button type="button" variant="outline" aria-expanded={open} onClick={() => setOpen(!open)}>Designation pay defaults</Button>
    {open ? <>
    <SearchableSelect label="Designation" placeholder="Choose a designation" options={options} loading={query.isFetching}
      value={options.find(option => option.value === id) ?? null} onChange={option => setId(option?.value ?? "")}
      error={query.error ? apiErrorMessage(query.error) : null} onRetry={() => void query.refetch()} />
    {selected ? <DefaultEditor key={selected.id} item={selected} close={() => setId("")} /> : null}
    </> : null}
  </section>;
}

function DefaultEditor({ item, close }: { item: PayDesignation; close: () => void }) {
  const [original] = useState(item.defaults);
  const [error, setError] = useState("");
  const gate = usePermissionAction({ kind: "all", permissions: ["CanViewCompensation", "CanViewDesignationPay", "CanSetDesignationPay"] });
  const [save, state] = compensationApi.useSetDesignationPayMutation();
  const form = useForm<SalaryValues>({ resolver: zodResolver(salarySchema), defaultValues: {
    ...salaryDefaults(original ?? null), from: original ? new Date(original.effectiveFrom) : null,
  } });
  const submit = form.handleSubmit(async values => {
    const denied = gate.check();
    if (denied) return setError(denied);
    const body = salaryPayload(values, item.id);
    if (!body || state.isLoading) return;
    const { basicSalary, effectiveFrom, allowances } = body;
    const result = await save({ id: item.id, revision: original?.revision ?? null, basicSalary, effectiveFrom, allowances });
    if ("error" in result) return setError(apiErrorMessage(result.error));
    toast.success(`Defaults saved for ${item.name}. New pay records created for ${result.data} employees.`);
    close();
  });
  return <section className="space-y-3 rounded border p-4">
    <p>These defaults apply to active staff in {item.name} without a pay record and to future assignments. Existing pay stays unchanged. Review individual tax and banking details before payroll.</p>
    <fieldset disabled={!gate.allowed || state.isLoading} className="space-y-3">
      <FormWizard form={form} className="sm:grid-cols-2" fields={[
        { type: InputTypes.NUMBER, name: "salary", label: "Basic salary (GHS)", required: true, min: 0 },
        { type: InputTypes.DATE, name: "from", label: "Effective from", required: true },
      ]} />
      <AllowanceFields form={form} />
      {error ? <p role="alert">{error}</p> : null}
      {gate.allowed ? <Button type="button" onClick={() => void submit()}>Save and apply defaults</Button> : null}
    </fieldset>
  </section>;
}
