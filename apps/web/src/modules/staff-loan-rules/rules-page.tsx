import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { loanRulesPermissions, loanRulesSchema, staffLoansApi, type LoanRules } from "@/shared/hr/staff-loans-api";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";

const between = (least: number, most: number) => z.number({ error: "Enter a number" }).min(least, `Enter ${least} or more`).max(most, `Enter up to ${most}`);
const whole = (least: number, most: number) => between(least, most).int("Enter a whole number");
const schema = z.object({ loanMonthsOfSalary: between(0, 60), longestMonths: whole(1, 120), advancePercent: between(0, 100), monthlyPercent: between(1, 100), serviceMonths: whole(0, 120) });
const fields: WizardField<LoanRules>[] = [
  { type: InputTypes.NUMBER, name: "loanMonthsOfSalary", label: "Largest loan (months of basic salary)", required: true, min: 0, max: 60, step: 0.5, description: "0 stops new loans." },
  { type: InputTypes.NUMBER, name: "longestMonths", label: "Longest time to pay back (months)", required: true, min: 1, max: 120, step: 1 },
  { type: InputTypes.NUMBER, name: "advancePercent", label: "Largest advance (% of basic salary)", required: true, min: 0, max: 100, step: 1, description: "0 stops new advances." },
  { type: InputTypes.NUMBER, name: "monthlyPercent", label: "Most taken in a month (% of basic salary)", required: true, min: 1, max: 100, step: 1, description: "Counts every loan and advance the person has." },
  { type: InputTypes.NUMBER, name: "serviceMonths", label: "Months of service before asking", required: true, min: 0, max: 120, step: 1 },
];

function Editor({ rules }: { rules: LoanRules }) {
  const [save, saving] = staffLoansApi.useSaveStaffLoanRulesMutation();
  const managing = usePermissionAction(loanRulesPermissions.manage);
  const form = useForm<LoanRules>({ resolver: zodResolver(schema), defaultValues: rules });
  const submit = useSave<LoanRules>((values) => save(values), "Loan rules saved", () => form.reset(form.getValues()), managing.check);
  return <form noValidate onSubmit={(event) => { void form.handleSubmit(submit.submit)(event); }} className="max-w-3xl space-y-4">
    <fieldset disabled={!managing.allowed || saving.isLoading}><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></fieldset>
    <p className="text-sm text-muted-foreground">A change applies to new requests and to those still waiting for approval. Loans already paid out keep their months. Ask your payroll adviser about tax before you allow larger or longer loans without interest.</p>
    {submit.message ? <p role="alert" className="text-sm text-destructive">{submit.message}</p> : null}
    {managing.allowed ? <Button type="submit" disabled={!form.formState.isDirty || saving.isLoading}>{saving.isLoading ? "Saving…" : "Save loan rules"}</Button>
      : <p className="text-sm text-muted-foreground">You can view these rules but not change them.</p>}
  </form>;
}

export function StaffLoanRulesPage() {
  const query = staffLoansApi.useStaffLoanRulesQuery();
  const parsed = useMemo(() => query.data ? loanRulesSchema.safeParse(query.data) : null, [query.data]);
  const rules = parsed?.success ? parsed.data : null;
  return <section className="page-fill">
    <SettingsHeader title="Staff loan rules" description="How much staff can borrow, and how fast it is taken back from pay." />
    {query.isLoading ? <FormPageSkeleton label="Loading loan rules" sections={[5]} />
      : query.error || !rules ? <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned rules the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div>
        : <Editor key={JSON.stringify(rules)} rules={rules} />}
  </section>;
}
