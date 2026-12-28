import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateFinanceProjectMutation, useEditFinanceProjectMutation, useProjectResearchQuery } from "../api/ledger-api";
import { projectFormSchema, type ProjectFormValues } from "../lib/expense-forms";
import { optionSchema, type FinanceProject } from "../lib/expenses";
import { currencyName, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

export function ProjectDialog({ company, project, onClose }: { company: LedgerCompany; project: FinanceProject | null; onClose: () => void }) {
  const permission = usePermissionAction(project ? ledgerKeys.editProject : ledgerKeys.createProject); const currency = currencyName(company.ledgerCurrency);
  const [create, creating] = useCreateFinanceProjectMutation(); const [edit, editing] = useEditFinanceProjectMutation(); const [message, setMessage] = useState("");
  const research = useProjectResearchQuery({ ...ledgerAudit.projects, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const options = useMemo(() => { const parsed = optionSchema.array().safeParse(research.currentData ?? []); return (parsed.success ? parsed.data : []).map((item) => ({ value: item.id, label: [item.symbol, item.name].filter(Boolean).join(" · ") })); }, [research.currentData]);
  const form = useForm<ProjectFormValues>({ resolver: zodResolver(projectFormSchema), defaultValues: { code: project?.code ?? "", name: project?.name ?? "", research: project?.rndProjectId ? { value: project.rndProjectId, label: project.rndProject ?? "" } : null, budget: project?.budget ?? null, spentBefore: project?.spentBefore ?? null } });
  const fields: WizardField<ProjectFormValues>[] = [
    { type: InputTypes.TEXT, name: "code", label: "Code", required: true },
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "research", label: "Research project", mode: "single", source: "sync", searchable: true, options, placeholder: "None", className: "md:col-span-2" },
    { type: InputTypes.NUMBER, name: "budget", label: `Budget (${currency})`, min: 0, step: 0.01, placeholder: "No budget", description: "Going over it warns the approver." },
    { type: InputTypes.NUMBER, name: "spentBefore", label: `Spent before these books (${currency})`, min: 0, step: 0.01, placeholder: "Nothing", description: "For a project already running. It counts against the budget and is not booked again." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const base = { ...ledgerAudit.projects, companyId: company.id }; const body = { code: values.code, name: values.name, rndProjectId: values.research?.value ?? null, budget: values.budget, spentBefore: values.spentBefore, version: project?.version ?? 0 };
    const result = project ? await edit({ ...base, id: project.id, domainEntitiesFinanceLedgerSaveFinanceProjectRequest: body }) : await create({ ...base, domainEntitiesFinanceLedgerSaveFinanceProjectRequest: body });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(project ? "Project saved" : "Project added"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={project ? `Edit ${project.code}` : "New project"} description="Costs can then be booked to it, whatever their type." form={form} fields={fields} submitLabel="Save" busy={creating.isLoading || editing.isLoading}
    message={message || (research.error ? apiErrorMessage(research.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
