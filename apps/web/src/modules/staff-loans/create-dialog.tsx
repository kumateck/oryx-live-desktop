import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, personOptions } from "@/shared/hr/hr-records";
import { askBody, isLoan, loanAskFields, loanAskShape, loanAskStart, monthsGiven, monthsMissing } from "@/shared/hr/loan-form";
import { loanOptionsSchema, loanPermissions, staffLoansApi } from "@/shared/hr/staff-loans-api";

const schema = z.object({ employee: chosen("Choose the person"), ...loanAskShape }).refine(monthsGiven, monthsMissing);
type Values = z.infer<typeof schema>;

/** HR enters a request for somebody who cannot ask on My loans. Another person approves it. */
export function CreateLoanDialog({ onClose }: { onClose: () => void }) {
  const [create, creating] = staffLoansApi.useCreateStaffLoanMutation();
  const permission = usePermissionAction(loanPermissions.add);
  const query = staffLoansApi.useStaffLoanOptionsQuery();
  const options = useMemo(() => { const parsed = loanOptionsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { employee: null, ...loanAskStart } });
  const kind = useWatch({ control: form.control, name: "kind" });
  const rules = options?.rules;
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "employee", label: "Employee", required: true, className: "md:col-span-2", placeholder: query.isLoading ? "Loading people…" : "Select employee", options: personOptions(options?.people ?? []) },
    ...loanAskFields(isLoan(kind), { loan: rules ? `At most ${rules.loanMonthsOfSalary} months' basic salary.` : "", advance: rules ? `At most ${rules.advancePercent}% of a month's basic salary.` : "", months: rules ? `At most ${rules.longestMonths} months.` : "" }) as WizardField<Values>[],
  ];
  const submit = useSave<Values>(async (values) => values.employee ? create({ employeeId: values.employee.value, ...askBody(values) }) : {}, "Request entered", onClose, permission.check);
  const unread = query.error ? apiErrorMessage(query.error) : query.data && !options ? "The server returned people the app could not read." : "";
  return <SettingsFormDialog title="Enter a loan request" description="Somebody else approves it, and the employee is told." form={form} fields={fields} saving={creating.isLoading} submitDisabled={!options}
    message={submit.message || unread} submitLabel="Enter request" onClose={onClose} onSubmit={submit.submit} />;
}
