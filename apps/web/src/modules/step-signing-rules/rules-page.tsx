import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { day } from "@/shared/shifts/calendar";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { SigningMode, signingRulePermissions, signingRulesSchema, stepSigningApi, type SigningRules } from "@/shared/step-signing/step-signing-api";

const modeOptions = [
  { value: String(SigningMode.NotChecked), label: "Do not check" },
  { value: String(SigningMode.Warn), label: "Ask for a reason, then let them sign" },
  { value: String(SigningMode.Stop), label: "Stop them until someone approves an exception" },
];
const grace = "Enter 0 to 240 minutes";
const schema = z.object({
  mode: z.string().nullable().refine((value): boolean => modeOptions.some((item) => item.value === value), "Choose what happens"),
  stopFrom: z.date().nullable(), checkShift: z.boolean(), checkTraining: z.boolean(),
  graceMinutes: z.number({ error: grace }).int("Enter whole minutes").min(0, grace).max(240, grace),
}).refine((values) => values.mode === String(SigningMode.NotChecked) || values.checkShift || values.checkTraining, { path: ["checkTraining"], message: "Choose at least one check" });
type Values = z.infer<typeof schema>;
/** Read as it is written, so a time zone cannot move the day. */
const written = (value: string | null): Date | null => {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  return parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : null;
};
const valuesOf = (rules: SigningRules): Values => ({ ...rules, mode: String(rules.mode), stopFrom: written(rules.stopFrom) });
const title = "Batch step signing", description = "Whether a person must be on shift and trained to start or complete a batch step, record final packing or transfer finished goods.";

export function StepSigningRulesPage() {
  const query = stepSigningApi.useStepSigningRulesQuery();
  const [save, saving] = stepSigningApi.useSaveStepSigningRulesMutation();
  const managing = usePermissionAction(signingRulePermissions.manage);
  const saved = useMemo(() => { const parsed = signingRulesSchema.safeParse(query.data); return parsed.success ? valuesOf(parsed.data) : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { mode: String(SigningMode.NotChecked), stopFrom: null, checkShift: true, checkTraining: true, graceMinutes: 30 } });
  const mode = useWatch({ control: form.control, name: "mode" });
  const [message, setMessage] = useState("");
  const dirty = form.formState.isDirty;
  // The form follows what the server holds until the user changes something.
  useEffect(() => { if (saved && !form.formState.isDirty) form.reset(saved); }, [saved, form]);
  if (query.isLoading) return <section className="page-fill"><SettingsHeader title={title} description={description} /><FormPageSkeleton label="Loading signing rules" sections={[4]} /></section>;
  if (query.error || !saved) return <section className="page-fill"><SettingsHeader title={title} description={description} />
    <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned rules the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;

  const warns = mode === String(SigningMode.Warn);
  const fields: WizardField<Values>[] = [
    { type: InputTypes.RADIO, name: "mode", label: "When a person should not be signing", required: true, options: modeOptions },
    ...(warns ? [{ type: InputTypes.DATE, name: "stopFrom", label: "Stop them from this day", description: "Until then they give a reason. Leave blank to keep asking for a reason." } satisfies WizardField<Values>] : []),
    { type: InputTypes.SWITCH, name: "checkShift", label: "Check that they are on shift", description: "Uses the published roster and approved overtime, not clock-in readings." },
    { type: InputTypes.NUMBER, name: "graceMinutes", label: "Minutes allowed before and after the shift", required: true, min: 0, max: 240 },
    { type: InputTypes.SWITCH, name: "checkTraining", label: "Check that their training is current", description: "Uses the skills set on each step under Skills." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = managing.check();
    setMessage(denied ?? "");
    const chosen = [SigningMode.NotChecked, SigningMode.Warn, SigningMode.Stop].find((item) => String(item) === values.mode);
    if (denied || chosen === undefined) return;
    const result = await save({ ...values, mode: chosen, stopFrom: chosen === SigningMode.Warn && values.stopFrom ? `${day(values.stopFrom)}T00:00:00Z` : null });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    form.reset(values);
    toast.success("Signing rules saved");
  });
  return <section className="page-fill">
    <SettingsHeader title={title} description={description} />
    <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-2xl space-y-4">
      <fieldset disabled={!managing.allowed || saving.isLoading}><FormWizard form={form} fields={fields} /></fieldset>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {managing.allowed ? <Button type="submit" disabled={!dirty || saving.isLoading}>{saving.isLoading ? <><Spinner />Saving…</> : "Save signing rules"}</Button>
        : <p className="text-sm text-muted-foreground">You can view the signing rules but not change them.</p>}
    </form>
  </section>;
}
