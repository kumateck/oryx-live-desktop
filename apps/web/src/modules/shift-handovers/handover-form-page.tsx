import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { handoverApi, handoverOptionsSchema, handoverPermissions as keys, handoverSchema, HandoverStatus, type Handover, type HandoverOptions } from "@/shared/shift-handover/handover-api";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { batchOptions, handoverBody, handoverFormSchema, handoverValues, type HandoverFormValues } from "./handover-form";
import { handoversRoot } from "./handovers-page";

const choices = (rows: readonly { id: string; name: string }[]) => rows.map((row) => ({ value: row.id, label: row.name }));

function HandoverForm({ item, options }: { item: Handover | null; options: HandoverOptions }) {
  const navigate = useNavigate();
  const [create, creating] = handoverApi.useCreateShiftHandoverMutation();
  const [update, updating] = handoverApi.useUpdateShiftHandoverMutation();
  const permission = usePermissionAction(keys.write);
  const form = useForm<HandoverFormValues>({ resolver: zodResolver(handoverFormSchema), defaultValues: handoverValues(item) });
  const [department, batches] = useWatch({ control: form.control, name: ["department", "batches"] });
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const saving = creating.isLoading || updating.isLoading;
  // A batch already on the handover stays on offer after its run ends.
  const open = useMemo(() => {
    const now = options.departments.find((row) => row.id === department?.value)?.openBatches ?? [];
    const kept = item && item.departmentId === department?.value ? item.batches.filter((batch) => !now.some((row) => row.productionActivityId === batch.productionActivityId)) : [];
    return batchOptions([...now, ...kept]);
  }, [options.departments, department?.value, item]);
  const departmentId = department?.value ?? null;
  const filledFor = useRef(departmentId);
  // Every open batch of the department is filled in when it is chosen; the writer takes out the ones that do not belong to this line.
  useEffect(() => {
    if (filledFor.current === departmentId) return;
    filledFor.current = departmentId;
    form.setValue("batches", open, { shouldDirty: true });
  }, [departmentId, open, form]);
  useEffect(() => { if (saved) void navigate(`${handoversRoot}/${encodeURIComponent(saved)}`); }, [saved, navigate]);

  const fields: WizardField<HandoverFormValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", required: true, placeholder: "Select department", options: choices(options.departments) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "line", label: "Line or room", required: true, placeholder: "Select line", options: choices(options.lines) },
    { type: InputTypes.DATE, name: "date", label: "Day the shift started", required: true, maxDate: new Date() },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "outgoing", label: "Shift leaving", required: true, placeholder: "Select shift", options: choices(options.shifts) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "incoming", label: "Shift coming in", required: true, placeholder: "Select shift", options: choices(options.shifts) },
    { type: InputTypes.TEXTAREA, name: "workDone", label: "Work done", rows: 3, className: "md:col-span-3", description: "Needed before you hand over." },
    { type: InputTypes.TEXTAREA, name: "problems", label: "Problems and what is still open", rows: 3, className: "md:col-span-3" },
    { type: InputTypes.TEXTAREA, name: "equipment", label: "Equipment", rows: 2, className: "md:col-span-3", description: "Breakdowns, cleaning due and anything set differently from normal." },
    { type: InputTypes.TEXTAREA, name: "safety", label: "Safety", rows: 2, className: "md:col-span-3" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "batches", label: "Batches still open", className: "md:col-span-3", disabled: !department, options: open,
      placeholder: !department ? "Choose the department first" : open.length ? "Select batches" : "No open batches in this department" },
    ...batches.map((batch): WizardField<HandoverFormValues> => ({ type: InputTypes.TEXTAREA, name: `batchNotes.${batch.value}`, label: `Note on ${batch.label}`, rows: 2, className: "md:col-span-3" })),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    const body = handoverBody(values);
    if (denied || !body) return;
    const result = item ? await update({ id: item.id, body }) : await create(body);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Handover saved as a draft");
    setSaved(item?.id ?? result.data ?? null);
  });
  return <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-4xl space-y-4">
    <UnsavedChangesGuard when={form.formState.isDirty && saved === null} />
    <fieldset disabled={saving}><FormWizard form={form} fields={fields} className="md:grid-cols-3" /></fieldset>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    <div className="flex justify-end gap-2">
      <Button asChild variant="outline"><Link to={item ? `${handoversRoot}/${encodeURIComponent(item.id)}` : handoversRoot}>Cancel</Link></Button>
      <Button type="submit" disabled={saving || !permission.allowed}>{saving ? <><Spinner />Saving…</> : "Save draft"}</Button></div>
  </form>;
}

/** Writes a new handover, or changes a draft. A signed one is never changed. */
export function ShiftHandoverFormPage() {
  const { id } = useParams();
  const query = handoverApi.useShiftHandoverQuery(id ?? "", { skip: !id });
  const optionQuery = handoverApi.useShiftHandoverOptionsQuery();
  const item = useMemo(() => { const parsed = handoverSchema.safeParse(query.currentData); return parsed.success ? parsed.data : null; }, [query.currentData]);
  const options = useMemo(() => { const parsed = handoverOptionsSchema.safeParse(optionQuery.data); return parsed.success ? parsed.data : null; }, [optionQuery.data]);
  const title = id ? "Edit handover" : "New handover";
  const failure = query.error ?? optionQuery.error;
  return <section className="page-fill">
    <PageHeader title={title} crumbs={[{ label: "Shift handovers", to: handoversRoot }, { label: title }]} />
    {query.isLoading || optionQuery.isLoading ? <FormPageSkeleton label="Loading handover" sections={[5, 5]} />
      : failure || !options || (id && !item) ? <div role="alert" className="space-y-3"><p>{failure ? apiErrorMessage(failure) : "The server returned a handover the app could not read."}</p>
        <Button type="button" variant="outline" onClick={() => { void optionQuery.refetch(); if (id) void query.refetch(); }}>Retry</Button></div>
      : item && item.status !== HandoverStatus.Draft ? <p role="alert">This handover is signed, so it can no longer be changed. <Link to={`${handoversRoot}/${encodeURIComponent(item.id)}`} className="underline">Open it</Link></p>
      : <HandoverForm key={item?.id ?? "new"} item={item} options={options} />}
  </section>;
}
