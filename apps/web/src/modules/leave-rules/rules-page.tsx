import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { ConfirmActionDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { leaveBalanceApi, leaveRulesPermissions, leaveRulesSchema, type LeaveRules } from "@/shared/leave/leave-balance-api";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { gradeNames, grantOptions, legalMinimum, months, rulesFormSchema, rulesPayload, rulesValues, type RulesValues } from "./rules-schema";

const title = "Leave rules", description = "How staff earn annual leave and what they can carry to the next year.";
type CarryPath = "" | `grades.${number}.`;
const carryFields = (path: CarryPath): WizardField<RulesValues>[] => [
  { type: InputTypes.NUMBER, name: `${path}carryOverDays`, label: "Most unused days that move to the next year", min: 0, max: 366, step: 1, description: "Leave empty to move them all. Enter 0 to move none." },
  { type: InputTypes.NUMBER, name: `${path}carryOverMonths`, label: "Months the moved days can be used", min: 1, max: 12, step: 1, description: "Leave empty if they do not expire." },
];
const companyFields = (fixed: boolean): WizardField<RulesValues>[] => [
  { type: InputTypes.RADIO, name: "grant", label: "When days are given", required: true, options: grantOptions, className: "md:col-span-2" },
  { type: InputTypes.SELECT, mode: "single", source: "sync", name: "yearStart", label: "Leave year starts in", required: true, options: months, disabled: fixed, ...(fixed ? { description: "Days have been given for this leave year, so the month is fixed." } : {}) },
  { type: InputTypes.NUMBER, name: "minimumDays", label: "Fewest days a year for anyone", required: true, min: legalMinimum, max: 366, step: 1, description: "Used when a designation has fewer." },
  ...carryFields(""),
];

function Editor({ rules }: { rules: LeaveRules }) {
  const [save, saving] = leaveBalanceApi.useSaveLeaveRulesMutation();
  const managing = usePermissionAction(leaveRulesPermissions.manage);
  const form = useForm<RulesValues>({ resolver: zodResolver(rulesFormSchema), defaultValues: rulesValues(rules) });
  const grades = useWatch({ control: form.control, name: "grades" });
  const [asking, setAsking] = useState<RulesValues | null>(null);
  const send = async (): Promise<string | null> => {
    const denied = managing.check();
    if (denied || !asking) return denied ?? "Check the rules first.";
    const result = await save(rulesPayload(asking, rules));
    if ("error" in result) return apiErrorMessage(result.error);
    form.reset(asking);
    setAsking(null);
    toast.success("Leave rules saved");
    return null;
  };
  return <form noValidate onSubmit={(event) => { void form.handleSubmit((values) => setAsking(values))(event); }} className="max-w-3xl space-y-4">
    {rules.saved ? null : <p role="status" className="rounded-md border p-3 text-sm">These rules have not been saved yet, so nobody is given leave days. Check them, then save.</p>}
    <fieldset disabled={!managing.allowed || saving.isLoading} className="space-y-4">
      <FormWizard form={form} fields={companyFields(rules.yearStartFixed)} className="md:grid-cols-2" />
      <section className="space-y-3"><h2 className="font-semibold">Staff grades</h2>
        {gradeNames.map((name, level) => {
          const fields: WizardField<RulesValues>[] = [
            { type: InputTypes.SWITCH, name: `grades.${level}.own`, label: `${name} have their own rules`, className: "md:col-span-2" },
            ...(grades[level]?.own ? [{ type: InputTypes.NUMBER, name: `grades.${level}.daysPerYear`, label: "Days a year", min: legalMinimum, max: 366, step: 1, description: "Leave empty to use the days on each designation.", className: "md:col-span-2" } satisfies WizardField<RulesValues>, ...carryFields(`grades.${level}.`)] : []),
          ];
          return <div key={name} className="rounded-md border p-3"><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></div>;
        })}
      </section>
    </fieldset>
    {managing.allowed ? <Button type="submit" disabled={(rules.saved && !form.formState.isDirty) || saving.isLoading}>Save leave rules</Button>
      : <p className="text-sm text-muted-foreground">You can view the leave rules but not change them.</p>}
    {asking ? <ConfirmActionDialog title="Save leave rules" destructive={false} confirmLabel="Save and give days" busyLabel="Saving…" require={leaveRulesPermissions.manage}
      description={rules.saved ? "Anyone due more days under these rules gets them now. Days already given are not taken back." : "Every active employee is given the days due for this leave year now, and the month it starts in becomes fixed. Enter any starting balances afterwards."}
      onClose={() => setAsking(null)} onConfirm={send} /> : null}
  </form>;
}

export function LeaveRulesPage() {
  const query = leaveBalanceApi.useLeaveRulesQuery();
  const parsed = useMemo(() => query.data ? leaveRulesSchema.safeParse(query.data) : null, [query.data]);
  const rules = parsed?.success ? parsed.data : null;
  return <section className="page-fill">
    <SettingsHeader title={title} description={description} />
    {query.isLoading ? <FormPageSkeleton label="Loading leave rules" sections={[4, 3]} />
      : query.error || !rules ? <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned rules the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div>
        : <Editor key={JSON.stringify(rules)} rules={rules} />}
  </section>;
}
