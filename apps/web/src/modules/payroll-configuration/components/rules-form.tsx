import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as I } from "@/shared/forms/input-types";
import { FormSectionSkeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { payrollConfigApi } from "../api/config-api";
import type { PayrollRules } from "../schemas/contracts";
import { partMonthOptions, rulesDefaults, rulesPayload, rulesSchema, type RulesValues } from "../schemas/rules-schema";
const percent = (name: Exclude<keyof RulesValues, "partMonth" | "partMonthDays" | "overtimeIncomeLimit">, label: string, description?: string): WizardField<RulesValues> => ({
  type: I.NUMBER, name, label: `${label} (%)`, min: 0, max: 100, required: true, ...(description ? { description } : {}),
});
const sections: { title: string; note: string; fields: WizardField<RulesValues>[] }[] = [
  {
    title: "Part of a month",
    note: "How someone who joins, leaves or changes salary during the month is paid. Approved unpaid leave always lowers pay.",
    fields: [{ type: I.SELECT, name: "partMonth", label: "Pay is divided by", mode: "single", source: "sync", options: partMonthOptions, required: true }],
  },
  {
    title: "Tax on bonus",
    note: "Bonus up to the limit has its own rate. Anything above it is taxed with the salary. The limit is for the whole year.",
    fields: [percent("bonusTaxRate", "Bonus tax rate"), percent("bonusLimitPercent", "Limit, as a share of yearly basic salary")],
  },
  {
    title: "Tax on junior staff overtime",
    note: "Applies to junior staff whose yearly pay is within the limit. Everyone else's overtime is taxed with the salary.",
    fields: [
      percent("overtimeTaxRate", "Overtime tax rate"),
      percent("overtimeLimitPercent", "Limit, as a share of monthly basic salary"),
      percent("overtimeExcessTaxRate", "Rate above the limit"),
      { type: I.NUMBER, name: "overtimeIncomeLimit", label: "Yearly pay limit (GHS)", min: 0, required: true },
    ],
  },
  {
    title: "Non-residents and casual workers",
    note: "Set who is non-resident or casual on the employee's compensation record.",
    fields: [
      percent("nonResidentTaxRate", "Non-resident rate"),
      percent("nonResidentBonusTaxRate", "Non-resident bonus and overtime rate"),
      percent("casualTaxRate", "Casual worker rate"),
    ],
  },
];
const monthDays: WizardField<RulesValues> = {
  type: I.NUMBER, name: "partMonthDays", label: "Days in every month", min: 1, max: 31, step: 1, required: true,
  description: "With 22, a day is the monthly pay divided by 22. A whole month is full pay.",
};
function Editor({ original }: { original: PayrollRules }) {
  const gate = usePermissionAction("CanManagePayrollConfiguration");
  const running = useRef(false);
  const [error, setError] = useState("");
  const [read] = payrollConfigApi.useLazyPayrollRulesQuery();
  const [save, state] = payrollConfigApi.useSavePayrollRulesMutation();
  const form = useForm<RulesValues>({ resolver: zodResolver(rulesSchema), defaultValues: rulesDefaults(original) });
  const partMonth = useWatch({ control: form.control, name: "partMonth" });
  const submit = form.handleSubmit(async (values) => {
    if (running.current) return;
    const denied = gate.check();
    if (denied) return setError(denied);
    running.current = true;
    setError("");
    try {
      const fresh = await read(undefined, false);
      if ("error" in fresh) return setError(apiErrorMessage(fresh.error));
      if (JSON.stringify(fresh.data) !== JSON.stringify(original)) return setError("These rules changed after you opened them. Reload the page and review them.");
      const revoked = gate.check();
      if (revoked) return setError(revoked);
      const saved = await save(rulesPayload(values));
      if ("error" in saved) return setError(apiErrorMessage(saved.error));
      toast.success("Payroll rules saved");
    } finally {
      running.current = false;
    }
  });
  return (
    <form noValidate onSubmit={submit} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
      <fieldset disabled={state.isLoading || !gate.allowed} className="space-y-4">
        {sections.map((section) => (
          <section key={section.title} className="space-y-2 rounded-md border p-3">
            <h2 className="font-semibold">{section.title}</h2>
            <p className="text-sm text-muted-foreground">{section.note}</p>
            <FormWizard form={form} fields={partMonth?.value === "3" && section === sections[0] ? [...section.fields, monthDays] : section.fields} className="sm:grid-cols-2 xl:grid-cols-4" />
          </section>
        ))}
      </fieldset>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {gate.allowed ? <Button disabled={state.isLoading}>{state.isLoading ? "Saving…" : "Save rules"}</Button> : null}
    </form>
  );
}
export function RulesForm() {
  const query = payrollConfigApi.usePayrollRulesQuery();
  if (query.isLoading)
    return (
      <SkeletonRegion label="Loading payroll rules">
        <FormSectionSkeleton />
      </SkeletonRegion>
    );
  if (!query.currentData)
    return (
      <section role="alert" className="space-y-3">
        <p>{query.error ? apiErrorMessage(query.error) : "The payroll rules could not be read."}</p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Retry payroll rules
        </Button>
      </section>
    );
  return <Editor key={JSON.stringify(query.currentData)} original={query.currentData} />;
}
