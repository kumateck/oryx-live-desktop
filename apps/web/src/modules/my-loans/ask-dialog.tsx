import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { askBody, isLoan, loanAskFields, loanAskShape, loanAskStart, monthsGiven, monthsMissing } from "@/shared/hr/loan-form";
import { ownLoanPermissions, staffLoansApi, type MyLoans } from "@/shared/hr/staff-loans-api";
import { money } from "@/shared/payroll/money";

/** The server checks the limits again, so the form only stops what can never pass. */
const schemaFor = (mine: MyLoans) => z.object(loanAskShape).refine(monthsGiven, monthsMissing).superRefine((values, context) => {
  const loan = isLoan(values.kind), most = loan ? mine.largestLoan : mine.largestAdvance;
  if (most <= 0) context.addIssue({ code: "custom", path: ["kind"], message: loan ? "The company does not give loans at the moment" : "The company does not give advances at the moment" });
  else if (values.amount > most) context.addIssue({ code: "custom", path: ["amount"], message: `The most you can ask for is ${money(most)}` });
  if (loan && values.months > mine.longestMonths) context.addIssue({ code: "custom", path: ["months"], message: `The longest is ${mine.longestMonths} months` });
  const month = values.amount / (loan ? values.months : 1);
  if (values.amount <= most && month > mine.largestMonth + 0.005) context.addIssue({ code: "custom", path: [loan ? "months" : "amount"], message: `This takes ${money(Math.round(month * 100) / 100)} a month. The most is ${money(mine.largestMonth)}` });
});
type Values = z.infer<ReturnType<typeof schemaFor>>;

export function AskDialog({ mine, onClose }: { mine: MyLoans; onClose: () => void }) {
  const [ask, asking] = staffLoansApi.useAskForLoanMutation();
  const permission = usePermissionAction(ownLoanPermissions.ask);
  const form = useForm<Values>({ resolver: zodResolver(schemaFor(mine)), defaultValues: loanAskStart });
  const kind = useWatch({ control: form.control, name: "kind" });
  const submit = useSave<Values>((values) => ask(askBody(values)), "Request sent", onClose, permission.check);
  return <SettingsFormDialog title="Ask for a loan or advance" description={`There is no interest. It is taken back from your pay, at most ${money(mine.largestMonth)} a month.`} form={form}
    fields={loanAskFields(isLoan(kind), { loan: `At most ${money(mine.largestLoan)}.`, advance: `At most ${money(Math.min(mine.largestAdvance, mine.largestMonth))}.`, months: `At most ${mine.longestMonths} months.` })}
    saving={asking.isLoading} submitDisabled={!permission.allowed} message={submit.message} submitLabel="Send request" onClose={onClose} onSubmit={submit.submit} />;
}
