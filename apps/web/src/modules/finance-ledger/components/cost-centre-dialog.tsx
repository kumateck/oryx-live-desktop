import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCostCentreChoicesQuery, useCreateCostCentreMutation, useEditCostCentreMutation } from "../api/budget-api";
import { centreChoicesSchema, centreFormSchema, type CentreFormValues, type CostCentre } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** Adds a cost centre, or changes the name, department, manager and state of one. Its code stays. */
export function CostCentreDialog({ company, centre, onClose }: { company: LedgerCompany; centre: CostCentre | null; onClose: () => void }) {
  const permission = usePermissionAction(centre ? ledgerKeys.editCostCentre : ledgerKeys.createCostCentre); const [message, setMessage] = useState("");
  const [create, creating] = useCreateCostCentreMutation(); const [edit, editing] = useEditCostCentreMutation();
  const query = useCostCentreChoicesQuery({ ...ledgerAudit.costCentres, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const choices = useMemo(() => {
    const parsed = centreChoicesSchema.safeParse(query.currentData ?? {}); const of = (items: readonly { id: string; name: string | null }[]) => items.map((item) => ({ value: item.id, label: item.name ?? "" }));
    return parsed.success ? { departments: of(parsed.data.departments), people: of(parsed.data.people) } : { departments: [], people: [] };
  }, [query.currentData]);
  const form = useForm<CentreFormValues>({ resolver: zodResolver(centreFormSchema), defaultValues: { code: centre?.code ?? "", name: centre?.name ?? "", closed: centre?.isClosed ?? false,
    department: centre?.departmentId ? { value: centre.departmentId, label: centre.department ?? "" } : null, manager: centre?.managerId ? { value: centre.managerId, label: centre.manager ?? "" } : null } });
  const fields: WizardField<CentreFormValues>[] = [
    { type: InputTypes.TEXT, name: "code", label: "Code", required: true, readOnly: Boolean(centre), description: centre ? "The code never changes." : "Short, for files and reports. It cannot change later." },
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "department", label: "Department", mode: "single", source: "sync", searchable: true, options: choices.departments, placeholder: "None", description: "Its pay and staff expenses then count here by themselves." },
    { type: InputTypes.SELECT, name: "manager", label: "Manager", mode: "single", source: "sync", searchable: true, options: choices.people, placeholder: "Nobody", description: "May see the budget of this cost centre." },
    ...(centre ? [{ type: InputTypes.SWITCH, name: "closed", label: "Closed", description: "A closed cost centre takes no new entries. Its history stays.", className: "md:col-span-2" } satisfies WizardField<CentreFormValues>] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const base = { ...ledgerAudit.costCentres, companyId: company.id }; const shared = { name: values.name, departmentId: values.department?.value ?? null, managerId: values.manager?.value ?? null };
    const result = centre ? await edit({ ...base, id: centre.id, domainEntitiesFinanceLedgerEditFinanceCostCentreRequest: { ...shared, isClosed: values.closed, version: centre.version } })
      : await create({ ...base, domainEntitiesFinanceLedgerCreateFinanceCostCentreRequest: { ...shared, code: values.code } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(centre ? "Cost centre saved" : "Cost centre added"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={centre ? `Edit ${centre.code}` : "New cost centre"} description="A part of the company that income and costs are counted for, usually a department." form={form} fields={fields} submitLabel="Save"
    busy={creating.isLoading || editing.isLoading} message={message || (query.error ? apiErrorMessage(query.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
