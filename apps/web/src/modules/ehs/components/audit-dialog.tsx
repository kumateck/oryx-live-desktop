import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { SelectOption, WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { auditAudit, useEditAuditMutation, usePlanAuditMutation } from "../api/audit-api";
import { optionOf, useAuditChecklists, useAuditors, useEhsOptions } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { dayDate, dayValue } from "../lib/actions";
import { auditKeys, auditTypeLabels, internalAudit, outsiderLines, outsidersOf, type AuditType } from "../lib/audits";
import { optionsOf } from "../lib/reports";
import { auditFormSchema, isMoved, type Audit, type AuditValues } from "../schemas/audit-schema";

const wide = "md:col-span-2", types = optionsOf(auditTypeLabels);
const withKept = (options: readonly SelectOption[], kept: readonly SelectOption[]) => [...kept.filter((item) => !options.some((option) => option.value === item.value)), ...options];

/** Plans an audit, or changes one that is not submitted. */
export function AuditDialog({ audit = null, onClose }: { audit?: Audit | null; onClose: () => void }) {
  // Kept from when the dialog opened: a change by somebody else since then must be refused, not overwritten.
  const [before] = useState(() => audit ? { version: audit.version, inspectorId: audit.inspectorId, plannedFrom: audit.plannedFrom.slice(0, 10), dueDate: audit.dueDate.slice(0, 10), hasChecklist: audit.checklistName !== null } : null);
  // People and sites that can no longer be chosen stay on the audit until somebody takes them off.
  const [had] = useState(() => ({ lead: audit ? [{ value: audit.inspectorId, label: audit.inspector ?? "Unnamed" }] : [], team: (audit?.team ?? []).map(optionOf), sites: (audit?.sites ?? []).map(optionOf) }));
  const [plan] = usePlanAuditMutation(), [edit] = useEditAuditMutation();
  const permission = usePermissionAction(before ? auditKeys.edit : auditKeys.create);
  const people = useAuditors(), checklists = useAuditChecklists(before !== null);
  const { options } = useEhsOptions();
  const schema = useMemo(() => auditFormSchema(before, dayValue), [before]);
  const form = useForm<AuditValues>({ resolver: zodResolver(schema), defaultValues: {
    title: audit?.title ?? "", type: types.find((item) => item.value === String(audit?.type ?? internalAudit)) ?? null, standard: audit?.standard ?? "", scope: audit?.scope ?? "", checklist: null, sites: had.sites, lead: had.lead[0] ?? null, team: had.team,
    plannedFrom: audit ? dayDate(audit.plannedFrom) : null, dueDate: audit ? dayDate(audit.dueDate) : null, outsiders: outsiderLines(audit?.outsiders ?? []), notes: audit?.notes ?? "", reason: "" } });
  const [type, lead, plannedFrom, dueDate] = useWatch({ control: form.control, name: ["type", "lead", "plannedFrom", "dueDate"] });
  const moved = isMoved(before, { lead, plannedFrom, dueDate }, dayValue), internal = type !== null && Number(type.value) === internalAudit;
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<AuditValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "Title", required: true, className: wide, placeholder: "For example: yearly audit of waste handling" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Who audits", required: true, options: types },
    { type: InputTypes.TEXT, name: "standard", label: "Standard", placeholder: "For example: ISO 14001" },
    { type: InputTypes.TEXTAREA, name: "scope", label: "Scope", required: true, rows: 2, className: wide, description: "What is audited: areas, processes or topics." },
    ...(before ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "checklist", label: "Checklist", required: internal, options: checklists, placeholder: internal ? "Choose the checklist" : "No checklist", className: wide,
      description: internal ? "The audit keeps the questions as they are now." : "An audit from outside can do without. The lead auditor then writes closing notes." }] satisfies WizardField<AuditValues>[]),
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "sites", label: "Sites", required: true, options: withKept((options?.sites ?? []).map(optionOf), had.sites), placeholder: "Choose one or more", className: wide },
    { type: InputTypes.DATE, name: "plannedFrom", label: "First day", required: true }, { type: InputTypes.DATE, name: "dueDate", label: "Last day", required: true },
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "lead", label: "Lead auditor", required: true, options: withKept(people, had.lead), placeholder: "Choose who leads and submits", description: "For an audit from outside: the colleague who looks after it." },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "team", label: "Team", options: withKept(people, had.team).filter((person) => person.value !== lead?.value), placeholder: "Nobody else", description: "They answer questions too." },
    { type: InputTypes.TEXTAREA, name: "outsiders", label: "Auditors from outside", rows: 2, className: wide, placeholder: "Name, organisation", description: "One on each line: the name, a comma and the organisation." },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes for the auditors", rows: 2, className: wide },
    ...(moved ? [{ type: InputTypes.TEXTAREA, name: "reason", label: "Reason for another lead auditor or other days", required: true, rows: 2, className: wide }] satisfies WizardField<AuditValues>[] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.lead || !values.plannedFrom || !values.dueDate) return;
    setBusy(true);
    const leadId = values.lead.value;
    const sent = { title: values.title, type: Number(values.type?.value) as AuditType, standard: values.standard || null, scope: values.scope, siteIds: values.sites.map((site) => site.value), inspectorId: leadId, teamIds: values.team.map((person) => person.value).filter((id) => id !== leadId),
      plannedFrom: dayValue(values.plannedFrom), dueDate: dayValue(values.dueDate), outsiders: outsidersOf(values.outsiders), notes: values.notes || null };
    const result = audit && before ? await edit({ ...auditAudit, id: audit.id, domainEntitiesEhsUpdateEhsAuditRequest: { ...sent, reason: moved ? values.reason : null, version: before.version } })
      : await plan({ ...auditAudit, domainEntitiesEhsCreateEhsAuditRequest: { ...sent, checklistId: values.checklist?.value ?? null } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(audit ? "Audit saved" : "Audit planned");
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title={audit ? `Edit ${audit.number}` : "New audit"} description={audit ? "Answers already given stay. Every change is kept in the history." : "The lead auditor and the team get a message about it."} form={form} fields={fields}
    submitLabel={audit ? "Save audit" : "Plan audit"} busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
