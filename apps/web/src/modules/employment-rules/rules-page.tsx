import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { contractsApi, employmentRulePermissions as keys, employmentRulesSchema } from "@/shared/hr/contracts-api";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";

const between = (low: number, high: number) => { const message = `Enter ${low} to ${high}`; return z.number({ error: message }).int("Enter a whole number").min(low, message).max(high, message); };
const schema = z.object({
  probationMonths: between(0, 24), fixedTermMonths: between(1, 120), temporaryMonths: between(1, 24), temporaryLimitMonths: between(1, 24), reminderDays: between(1, 180), noticeDays: between(0, 365),
}).refine((values) => values.temporaryMonths <= values.temporaryLimitMonths, { path: ["temporaryMonths"], message: "This cannot be longer than the limit for temporary work" });
type Values = z.infer<typeof schema>;
const title = "Employment rules", description = "The usual length of contracts, probation and notice, and how early to remind HR.";
const fields: WizardField<Values>[] = [
  { type: InputTypes.NUMBER, name: "probationMonths", label: "Probation (months)", required: true, min: 0, max: 24, description: "Filled in on a person's first contract. 0 for none." },
  { type: InputTypes.NUMBER, name: "fixedTermMonths", label: "Fixed-term contract (months)", required: true, min: 1, max: 120 },
  { type: InputTypes.NUMBER, name: "temporaryMonths", label: "Casual or temporary work (months)", required: true, min: 1, max: 24 },
  { type: InputTypes.NUMBER, name: "temporaryLimitMonths", label: "Longest temporary work without a break (months)", required: true, min: 1, max: 24, description: "The Labour Act treats temporary staff employed for six months in a row as permanent." },
  { type: InputTypes.NUMBER, name: "reminderDays", label: "Remind this many days ahead", required: true, min: 1, max: 180, description: "For contracts, probations and the limit for temporary work." },
  { type: InputTypes.NUMBER, name: "noticeDays", label: "Notice when someone leaves (days)", required: true, min: 0, max: 365, description: "Agree this with each contract. It is shown as a guide, not enforced." },
];

export function EmploymentRulesPage() {
  const query = contractsApi.useEmploymentRulesQuery();
  const [save, saving] = contractsApi.useSaveEmploymentRulesMutation();
  const managing = usePermissionAction(keys.manage);
  const saved = useMemo(() => { const parsed = employmentRulesSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { probationMonths: 6, fixedTermMonths: 12, temporaryMonths: 3, temporaryLimitMonths: 6, reminderDays: 30, noticeDays: 30 } });
  const [message, setMessage] = useState("");
  const dirty = form.formState.isDirty;
  // The form follows what the server holds until the user changes something.
  useEffect(() => { if (saved && !form.formState.isDirty) form.reset(saved); }, [saved, form]);
  if (query.isLoading) return <section className="page-fill"><SettingsHeader title={title} description={description} /><FormPageSkeleton label="Loading employment rules" sections={[6]} /></section>;
  if (query.error || !saved) return <section className="page-fill"><SettingsHeader title={title} description={description} />
    <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned rules the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;
  const submit = form.handleSubmit(async (values) => {
    const denied = managing.check();
    setMessage(denied ?? "");
    if (denied) return;
    const result = await save(values);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    form.reset(values);
    toast.success("Employment rules saved");
  });
  return <section className="page-fill">
    <SettingsHeader title={title} description={description} />
    <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-3xl space-y-4">
      <fieldset disabled={!managing.allowed || saving.isLoading}><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></fieldset>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {managing.allowed ? <Button type="submit" disabled={!dirty || saving.isLoading}>{saving.isLoading ? <><Spinner />Saving…</> : "Save employment rules"}</Button>
        : <p className="text-sm text-muted-foreground">You can view the employment rules but not change them.</p>}
    </form>
  </section>;
}
