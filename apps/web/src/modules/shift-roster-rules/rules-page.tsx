import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { rosterApi, rosterRulePermissions, rosterRulesSchema, SwapRule, type RosterRules } from "@/shared/shifts/roster-api";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";

export const swapRuleOptions = [
  { value: String(SwapRule.StaffAsk), label: "Staff ask, the colleague agrees and the supervisor approves" },
  { value: String(SwapRule.SupervisorOnly), label: "Only supervisors swap shifts" },
  { value: String(SwapRule.NotAllowed), label: "Shifts are not swapped" },
];
const schema = z.object({
  approvalRequired: z.boolean(),
  noticeDays: z.number({ error: "Enter the days of notice, or 0" }).int("Enter whole days").min(0, "Enter 0 or more").max(90, "Notice can be up to 90 days"),
  swaps: z.string().nullable().refine((value): boolean => swapRuleOptions.some((item) => item.value === value), "Choose how shifts are swapped"),
  stopShortRosters: z.boolean(),
});
type Values = z.infer<typeof schema>;
const valuesOf = (rules: RosterRules): Values => ({ approvalRequired: rules.approvalRequired, noticeDays: rules.noticeDays, swaps: String(rules.swaps), stopShortRosters: rules.stopShortRosters });
const fields: WizardField<Values>[] = [
  { type: InputTypes.SWITCH, name: "approvalRequired", label: "A second person approves each roster", description: "When this is off, whoever plans the roster publishes it to staff." },
  { type: InputTypes.NUMBER, name: "noticeDays", label: "Notice before a roster starts (days)", required: true, min: 0, max: 90, description: "Planners are reminded as this day nears. A late roster can still be published." },
  { type: InputTypes.RADIO, name: "swaps", label: "Swapping shifts", required: true, options: swapRuleOptions },
  { type: InputTypes.SWITCH, name: "stopShortRosters", label: "Do not publish a roster that is short of people", description: "Uses the staffing needs of each line. When this is off, planners see what is short and can still publish." },
];
const title = "Roster rules", description = "How shift rosters are approved, published and swapped across the company.";

export function ShiftRosterRulesPage() {
  const query = rosterApi.useShiftRosterRulesQuery();
  const [save, saving] = rosterApi.useSaveShiftRosterRulesMutation();
  const managing = usePermissionAction(rosterRulePermissions.manage);
  const saved = useMemo(() => { const parsed = rosterRulesSchema.safeParse(query.data); return parsed.success ? valuesOf(parsed.data) : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { approvalRequired: true, noticeDays: 14, swaps: String(SwapRule.StaffAsk), stopShortRosters: false } });
  const [message, setMessage] = useState("");
  const dirty = form.formState.isDirty;
  // The form follows what the server holds until the user changes something.
  useEffect(() => { if (saved && !form.formState.isDirty) form.reset(saved); }, [saved, form]);
  if (query.isLoading) return <section className="page-fill"><SettingsHeader title={title} description={description} /><FormPageSkeleton label="Loading roster rules" sections={[3]} /></section>;
  if (query.error || !saved) return <section className="page-fill"><SettingsHeader title={title} description={description} />
    <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned rules the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;

  const submit = form.handleSubmit(async (values) => {
    const denied = managing.check();
    setMessage(denied ?? "");
    const swaps = [SwapRule.StaffAsk, SwapRule.SupervisorOnly, SwapRule.NotAllowed].find((rule) => String(rule) === values.swaps);
    if (denied || swaps === undefined) return;
    const result = await save({ approvalRequired: values.approvalRequired, noticeDays: values.noticeDays, swaps, stopShortRosters: values.stopShortRosters });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    form.reset(values);
    toast.success("Roster rules saved");
  });
  return <section className="page-fill">
    <SettingsHeader title={title} description={description} />
    <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-2xl space-y-4">
      <fieldset disabled={!managing.allowed || saving.isLoading}><FormWizard form={form} fields={fields} /></fieldset>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {managing.allowed ? <Button type="submit" disabled={!dirty || saving.isLoading}>{saving.isLoading ? <><Spinner />Saving…</> : "Save roster rules"}</Button>
        : <p className="text-sm text-muted-foreground">You can view the roster rules but not change them.</p>}
    </form>
  </section>;
}
