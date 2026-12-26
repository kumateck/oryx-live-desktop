import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { PermissionRequirement } from "@/shared/auth/access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { reportAudit, useAddInvolvedMutation, useAddObservationPersonMutation, useAddWitnessMutation, useEditInvolvedMutation, useEditObservationPersonMutation, useEditWitnessMutation, useRemoveInvolvedMutation, useRemoveObservationPersonMutation, useRemoveWitnessMutation } from "../api/report-api";
import { openChoices, useColleagues, useEhsOptions } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { injuryOutcomes, lostTime, outcomeText, restrictedWork, type InjuryOutcome } from "../lib/injuries";
import { incident, inProgress, injuryKeys, involved, reportKinds, witness } from "../lib/reports";
import { personSchema, type PersonValues, type Report, type ReportPerson } from "../schemas/report-schema";

/** The three groups have their own addresses and keys: people hurt in an incident, its witnesses, and people in an observation. */
type Group = "involved" | "witnesses" | "observation";
const words = {
  involved: { title: "People involved", add: "Add person involved", one: "person involved", none: "Nobody is recorded yet." },
  witnesses: { title: "Witnesses", add: "Add witness", one: "witness", none: "No witnesses are recorded." },
  observation: { title: "People", add: "Add person", one: "person", none: "Nobody is recorded yet." },
} as const;
const needs: Record<Group, PermissionRequirement> = { involved: { kind: "all", permissions: [injuryKeys.view, injuryKeys.edit] }, witnesses: reportKinds[0].keys.edit, observation: reportKinds[1].keys.edit };

function usePeopleChanges(group: Group) {
  const [addInvolved] = useAddInvolvedMutation(), [editInvolved] = useEditInvolvedMutation(), [removeInvolved] = useRemoveInvolvedMutation();
  const [addWitness] = useAddWitnessMutation(), [editWitness] = useEditWitnessMutation(), [removeWitness] = useRemoveWitnessMutation();
  const [addPerson] = useAddObservationPersonMutation(), [editPerson] = useEditObservationPersonMutation(), [removePerson] = useRemoveObservationPersonMutation();
  const save = (id: string, personId: string | null, values: PersonValues, version: number) => {
    const staff = values.from === "staff";
    const who = { employeeId: staff ? values.employee?.value ?? null : null, name: staff ? null : values.name, company: staff ? null : values.company || null, version };
    if (group === "involved") {
      const domainEntitiesEhsSaveEhsInvolvedRequest = { ...who, injuryTypeIds: values.injuries.map((injury) => injury.value), fatal: values.fatal, contractor: !staff && values.contractor, outcome: Number(values.outcome) as InjuryOutcome,
        // Days belong to the outcomes that have them, as the server checks too.
        daysAway: values.outcome === lostTime ? values.daysAway : 0, daysRestricted: values.outcome === lostTime || values.outcome === restrictedWork ? values.daysRestricted : 0 };
      return personId ? editInvolved({ ...reportAudit, id, personId, domainEntitiesEhsSaveEhsInvolvedRequest }) : addInvolved({ ...reportAudit, id, domainEntitiesEhsSaveEhsInvolvedRequest });
    }
    if (group === "witnesses") return personId ? editWitness({ ...reportAudit, id, personId, domainEntitiesEhsSaveEhsWitnessRequest: who }) : addWitness({ ...reportAudit, id, domainEntitiesEhsSaveEhsWitnessRequest: who });
    const domainEntitiesEhsSaveEhsObservationPersonRequest = { ...who, role: Number(values.role) as 0 | 1 };
    return personId ? editPerson({ ...reportAudit, id, personId, domainEntitiesEhsSaveEhsObservationPersonRequest }) : addPerson({ ...reportAudit, id, domainEntitiesEhsSaveEhsObservationPersonRequest });
  };
  return { save, remove: group === "involved" ? removeInvolved : group === "witnesses" ? removeWitness : removePerson };
}

function PersonDialog({ report, group, person, onClose }: { report: Report; group: Group; person: ReportPerson | null; onClose: () => void }) {
  const [version] = useState(report.version);
  const { options } = useEhsOptions();
  const { save } = usePeopleChanges(group);
  const permission = usePermissionAction(needs[group]);
  const form = useForm<PersonValues>({ resolver: zodResolver(personSchema), defaultValues: {
    from: person && !person.employeeId ? "outside" : "staff", employee: person?.employeeId ? { value: person.employeeId, label: person.name } : null, name: person && !person.employeeId ? person.name : "", company: person?.company ?? "",
    role: String(person?.role ?? witness), injuries: (person?.injuries ?? []).map((injury) => ({ value: injury.id, label: injury.name })), fatal: person?.fatal ?? false,
    contractor: person?.contractor ?? false, outcome: String(person?.outcome ?? 0), daysAway: person?.daysAway ?? 0, daysRestricted: person?.daysRestricted ?? 0 } });
  const [from, outcome] = useWatch({ control: form.control, name: ["from", "outcome"] });
  const colleagues = useColleagues();
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<PersonValues>[] = [
    { type: InputTypes.RADIO, name: "from", label: "Who", required: true, className: "md:col-span-2", options: [{ value: "staff", label: "A colleague" }, { value: "outside", label: "Somebody from outside" }] },
    ...(from === "staff" ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "employee", label: "Colleague", required: true, options: colleagues, placeholder: "Choose a colleague", className: "md:col-span-2" }] satisfies WizardField<PersonValues>[]
      : [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true }, { type: InputTypes.TEXT, name: "company", label: "Company" }] satisfies WizardField<PersonValues>[]),
    ...(group === "observation" ? [{ type: InputTypes.RADIO, name: "role", label: "Part in it", required: true, className: "md:col-span-2", options: [{ value: String(witness), label: "Witness" }, { value: String(involved), label: "Involved" }] }] satisfies WizardField<PersonValues>[] : []),
    ...(group === "involved" ? [
      { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "injuries", label: "Injuries", options: openChoices(options?.injuryTypes ?? [], person?.injuries), placeholder: "Leave empty when not hurt", className: "md:col-span-2" },
      ...(from === "outside" ? [{ type: InputTypes.SWITCH, name: "contractor", label: "A contractor who works for us", description: "Contractors count in the injury rates. Visitors do not.", className: "md:col-span-2" }] satisfies WizardField<PersonValues>[] : []),
      { type: InputTypes.RADIO, name: "outcome", label: "How bad it was", description: "The injury rates count these classes. Choose the worst that applies.", options: injuryOutcomes, className: "md:col-span-2" },
      ...(outcome === lostTime ? [{ type: InputTypes.NUMBER, name: "daysAway", label: "Days away from work", min: 0, max: 3650, step: 1, description: "Calendar days, without the day it happened." }] satisfies WizardField<PersonValues>[] : []),
      ...(outcome === lostTime || outcome === restrictedWork ? [{ type: InputTypes.NUMBER, name: "daysRestricted", label: "Days of restricted work", min: 0, max: 3650, step: 1 }] satisfies WizardField<PersonValues>[] : []),
      { type: InputTypes.SWITCH, name: "fatal", label: "This person died", className: "md:col-span-2" },
    ] satisfies WizardField<PersonValues>[] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const result = await save(report.id, person?.id ?? null, values, version);
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(person ? "Person saved" : "Person added");
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title={person ? `Edit ${words[group].one}` : words[group].add} description={group === "involved" ? "Only people who may see injury details can read this." : `Everybody who may see ${report.number} can read this.`} form={form} fields={fields}
    submitLabel={person ? "Save" : "Add"} busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}

function People({ report, group, people }: { report: Report; group: Group; people: readonly ReportPerson[] }) {
  const { allows } = useAccess();
  const { remove } = usePeopleChanges(group);
  const [open, setOpen] = useState<{ person: ReportPerson | null } | null>(null), [removing, setRemoving] = useState<ReportPerson | null>(null);
  const mayChange = report.status === inProgress && allows(needs[group]);
  const text = words[group];
  return <section className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">{text.title} ({people.length})</h2>
      {mayChange ? <Button type="button" size="sm" variant="outline" onClick={() => setOpen({ person: null })}><Plus />{text.add}</Button> : null}</div>
    {people.length ? <ul className="divide-y rounded-lg border">{people.map((person) => <li key={person.id} className="flex min-w-0 flex-wrap items-center gap-2 p-3 text-sm">
      <span className="min-w-0 flex-1 break-words"><span className="font-medium">{person.name}</span>{person.company ? <span className="text-muted-foreground"> · {person.company}</span> : null}{person.employeeId ? null : <span className="text-muted-foreground"> · from outside</span>}</span>
      {group === "observation" ? <Badge variant="outline">{person.role === witness ? "Witness" : "Involved"}</Badge> : null}
      {person.contractor ? <Badge variant="outline">Contractor</Badge> : null}{person.fatal ? <Badge variant="destructive">Fatal</Badge> : null}{outcomeText(person) ? <Badge variant="outline">{outcomeText(person)}</Badge> : null}{person.injuries.map((injury) => <Badge key={injury.id} variant="secondary">{injury.name}</Badge>)}
      {mayChange ? <><Button type="button" size="icon-sm" variant="ghost" aria-label={`Edit ${person.name}`} onClick={() => setOpen({ person })}><Pencil /></Button>
        <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${person.name}`} onClick={() => setRemoving(person)}><Trash2 /></Button></> : null}
    </li>)}</ul> : <p className="text-sm text-muted-foreground">{text.none}</p>}
    {open ? <PersonDialog report={report} group={group} person={open.person} onClose={() => setOpen(null)} /> : null}
    {removing ? <ConfirmActionDialog title={`Remove ${text.one}`} description={`Remove ${removing.name} from ${report.number}? The history keeps that they were recorded.`} confirmLabel="Remove" busyLabel="Removing…" require={needs[group]} onClose={() => setRemoving(null)}
      onConfirm={async () => { const result = await remove({ ...reportAudit, id: report.id, personId: removing.id, version: report.version }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Person removed"); return null; }} /> : null}
  </section>;
}

export function ReportPeople({ report }: { report: Report }) {
  const hurt = useMemo(() => report.people.filter((person) => person.role === involved), [report.people]);
  if (report.kind !== incident) return <People report={report} group="observation" people={report.people} />;
  return <div className="space-y-5">
    {report.injuryDetailsHidden ? <section className="space-y-2"><h2 className="text-sm font-semibold">People involved ({report.involvedCount})</h2><p className="text-sm text-muted-foreground">Who was involved and how they were hurt is shown only to people who may see injury details.</p></section>
      : <People report={report} group="involved" people={hurt} />}
    <People report={report} group="witnesses" people={report.people.filter((person) => person.role === witness)} />
  </div>;
}
