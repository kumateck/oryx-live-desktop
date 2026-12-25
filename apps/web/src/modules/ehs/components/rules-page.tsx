import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { ehsAudit, useEhsRulesQuery, useSaveEhsRulesMutation } from "../api/ehs-api";
import { ehsPermissions } from "../lib/ehs";
import { rulesSchema, savedRulesSchema, type RulesValues } from "../schemas/ehs-schema";
import { EhsHeader } from "./ehs-header";

const fields: readonly WizardField<RulesValues>[] = [
  { type: InputTypes.SWITCH, name: "actionsAreChecked", label: "The EHS team checks finished actions", description: "When off, an action closes as soon as the responsible person marks it done." },
  { type: InputTypes.SWITCH, name: "rootCauseNeeded", label: "An incident needs a root cause before it is closed" },
  { type: InputTypes.NUMBER, name: "remindDaysBefore", label: "Days before the due date to send a reminder", required: true, min: 0, max: 60, step: 1, description: "0 sends it on the due date." },
  { type: InputTypes.NUMBER, name: "repeatOverdueDays", label: "Days between reminders of overdue work", required: true, min: 1, max: 60, step: 1 },
  { type: InputTypes.NUMBER, name: "warnLicenceDaysBefore", label: "Days before a licence ends to warn", required: true, min: 0, max: 365, step: 1, description: "From then on the licence is shown as “ends soon”." },
  { type: InputTypes.NUMBER, name: "remindCheckDaysBefore", label: "Days before the next check of a regulation to send a reminder", required: true, min: 0, max: 365, step: 1, description: "0 sends it on the day of the check." },
  { type: InputTypes.SWITCH, name: "tellManagerWhenOverdue", label: "Also tell the person's manager when work is overdue", description: "Uses the reporting manager in the person's employee record." },
  { type: InputTypes.SWITCH, name: "auditorsNotResponsible", label: "Auditors cannot be responsible for actions of their own audit", description: "Applies to the lead auditor and the team." },
  { type: InputTypes.RADIO, name: "injuryRateHours", label: "Injury rates are given for", required: true, options: [{ value: "1000000", label: "1,000,000 hours worked (ILO)" }, { value: "200000", label: "200,000 hours worked (OSHA)" }], description: "Used by the KPI reports. Changing it also changes earlier periods, so rates stay comparable." },
];
const start: RulesValues = { actionsAreChecked: true, rootCauseNeeded: true, remindDaysBefore: 3, repeatOverdueDays: 7, warnLicenceDaysBefore: 90, remindCheckDaysBefore: 14, tellManagerWhenOverdue: true, auditorsNotResponsible: true, injuryRateHours: "1000000", version: 0 };
const header = <EhsHeader title="EHS rules" description="How actions are checked, who may do them and when people are reminded." />;

export function EhsRulesPage() {
  const query = useEhsRulesQuery(ehsAudit);
  const [save, saving] = useSaveEhsRulesMutation();
  const editing = usePermissionAction(ehsPermissions.editRules);
  const saved = useMemo(() => { const parsed = savedRulesSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<RulesValues>({ resolver: zodResolver(rulesSchema), defaultValues: start });
  const [message, setMessage] = useState("");
  const [outdated, setOutdated] = useState(false);
  const dirty = form.formState.isDirty;
  // The form follows what the server holds until the user changes something.
  useEffect(() => { if (saved && !form.formState.isDirty) form.reset(saved); }, [saved, form]);
  if (query.isLoading) return <section className="page-fill">{header}<FormPageSkeleton label="Loading EHS rules" sections={[5]} /></section>;
  if (query.error || !saved) return <section className="page-fill">{header}
    <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned rules this app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;

  const submit = form.handleSubmit(async (values) => {
    const denied = editing.check();
    setMessage(denied ?? "");
    if (denied) return;
    const result = await save({ ...ehsAudit, domainEntitiesEhsEhsRulesDto: { ...values, injuryRateHours: Number(values.injuryRateHours) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); setOutdated(apiErrorCode(result.error) === "Ehs.Changed"); return; }
    const parsed = savedRulesSchema.safeParse(result.data);
    form.reset(parsed.success ? parsed.data : values);
    toast.success("EHS rules saved");
  });
  const reload = async () => {
    const parsed = savedRulesSchema.safeParse((await query.refetch()).data);
    if (!parsed.success) return;
    form.reset(parsed.data); setMessage(""); setOutdated(false);
  };
  return <section className="page-fill">{header}
    <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-2xl space-y-4">
      <fieldset disabled={!editing.allowed || saving.isLoading}><FormWizard form={form} fields={fields} /></fieldset>
      {message ? <div role="alert" className="flex flex-wrap items-center gap-3 text-sm"><p className="text-destructive">{message}</p>
        {outdated ? <Button type="button" size="sm" variant="outline" onClick={() => { void reload(); }}>Show the current rules</Button> : null}</div> : null}
      {editing.allowed ? <Button type="submit" disabled={!dirty || saving.isLoading}>{saving.isLoading ? <><Spinner />Saving…</> : "Save EHS rules"}</Button>
        : <p className="text-sm text-muted-foreground">You can view the EHS rules but not change them.</p>}
    </form>
  </section>;
}
