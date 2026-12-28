import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { monthYearValue } from "@/shared/date-pickers/date-utils";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, sentDay } from "@/shared/hr/hr-records";
import { note, payAmount } from "@/shared/hr/loan-form";
import { LoanKind, LoanMonthState, loanPermissions as keys, staffLoansApi, type StaffLoan } from "@/shared/hr/staff-loans-api";
import { money } from "@/shared/payroll/money";

interface DialogProps { loan: StaffLoan; onClose: () => void }
const month = z.string().nullable().refine((value): boolean => Boolean(value), "Choose the month");
const reference = z.string().trim().max(100, "Keep the reference under 101 characters");
const thisMonth = (now = new Date()) => monthYearValue(now.getFullYear(), now.getMonth() + 1);
const sentMonth = (value: string | null) => `${(value ?? "").slice(0, 7)}-01T00:00:00Z`;

const approveSchema = z.object({ note: z.string().trim().max(500, "Keep the note under 501 characters") });
type ApproveValues = z.infer<typeof approveSchema>;
const approveFields: WizardField<ApproveValues>[] = [{ type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2", description: "The employee sees it." }];
export function ApproveLoanDialog({ loan, onClose }: DialogProps) {
  const [decide, deciding] = staffLoansApi.useDecideStaffLoanMutation();
  const permission = usePermissionAction(keys.approve);
  const form = useForm<ApproveValues>({ resolver: zodResolver(approveSchema), defaultValues: { note: "" } });
  const submit = useSave<ApproveValues>((values) => decide({ id: loan.id, decision: "approve", note: values.note }), "Loan approved", onClose, permission.check);
  return <SettingsFormDialog title={`Approve ${money(loan.amount)} for ${loan.employeeName}`} description="Somebody else then pays it out. The limits are checked again now." form={form} fields={approveFields} saving={deciding.isLoading}
    message={submit.message} submitLabel="Approve" onClose={onClose} onSubmit={submit.submit} />;
}

const payOutSchema = z.object({ paidOn: dated("Choose the day it was paid"), firstMonth: month, reference });
type PayOutValues = z.infer<typeof payOutSchema>;
export function PayOutDialog({ loan, onClose }: DialogProps) {
  const [payOut, paying] = staffLoansApi.usePayOutStaffLoanMutation();
  const permission = usePermissionAction(keys.payOut);
  const form = useForm<PayOutValues>({ resolver: zodResolver(payOutSchema), defaultValues: { paidOn: new Date(), firstMonth: thisMonth(), reference: "" } });
  const fields: WizardField<PayOutValues>[] = [
    { type: InputTypes.DATE, name: "paidOn", label: "Paid on", required: true, maxDate: new Date() },
    { type: InputTypes.MONTH, name: "firstMonth", label: loan.kind === LoanKind.Advance ? "Take back from pay in" : "First month taken from pay", required: true },
    { type: InputTypes.TEXT, name: "reference", label: "Payment reference", className: "md:col-span-2", description: "For example the bank transfer or cheque number." },
  ];
  const submit = useSave<PayOutValues>(async (values) => values.paidOn ? payOut({ id: loan.id, paidOn: sentDay(values.paidOn), firstMonth: sentMonth(values.firstMonth), reference: values.reference }) : {}, "Payment recorded", onClose, permission.check);
  return <SettingsFormDialog title={`Record the payment to ${loan.employeeName}`} description={`Pay ${money(loan.amount)} first, then record it here. No money is sent from this page. The months are added to payroll as deductions.`}
    form={form} fields={fields} saving={paying.isLoading} message={submit.message} submitLabel="Record payment" onClose={onClose} onSubmit={submit.submit} />;
}

const planSchema = z.object({ firstMonth: month, months: z.number({ error: "Enter the number of months" }).int("Enter whole months").min(1, "Enter 1 month or more").max(120, "Enter fewer months"), reason: note("Say why the plan changes") });
type PlanValues = z.infer<typeof planSchema>;
const planFields: WizardField<PlanValues>[] = [
  { type: InputTypes.MONTH, name: "firstMonth", label: "Start from", required: true },
  { type: InputTypes.NUMBER, name: "months", label: "Over (months)", required: true, min: 1, step: 1, description: "1 takes everything that is left at once." },
  { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 2, className: "md:col-span-2", description: "The employee sees it." },
];
export function PlanDialog({ loan, onClose }: DialogProps) {
  const [change, changing] = staffLoansApi.useChangeStaffLoanPlanMutation();
  const permission = usePermissionAction(keys.plan);
  const left = loan.plan.filter((row) => row.state === LoanMonthState.Planned);
  const form = useForm<PlanValues>({ resolver: zodResolver(planSchema), defaultValues: { firstMonth: left[0]?.month.slice(0, 7) ?? thisMonth(), months: left.length || 1, reason: "" } });
  const submit = useSave<PlanValues>((values) => change({ id: loan.id, firstMonth: sentMonth(values.firstMonth), months: values.months, reason: values.reason }), "Plan changed", onClose, permission.check);
  return <SettingsFormDialog title={`Change the months for ${loan.employeeName}`} description={`This spreads ${money(loan.balance - loan.inPayroll)} again. Months a payroll already holds stay as they are.`} form={form} fields={planFields} saving={changing.isLoading}
    message={submit.message} submitLabel="Change months" onClose={onClose} onSubmit={submit.submit} />;
}

const repaySchema = (most: number) => z.object({ amount: payAmount.max(most, `The most is ${money(most)}`), paidOn: dated("Choose the day it was paid"), reference });
type RepayValues = z.infer<ReturnType<typeof repaySchema>>;
const repayFields: WizardField<RepayValues>[] = [
  { type: InputTypes.NUMBER, name: "amount", label: "Amount (GHS)", required: true, min: 0, step: 0.01 },
  { type: InputTypes.DATE, name: "paidOn", label: "Paid on", required: true, maxDate: new Date() },
  { type: InputTypes.TEXT, name: "reference", label: "Receipt or reference", className: "md:col-span-2" },
];
export function RepaymentDialog({ loan, onClose }: DialogProps) {
  const [record, recording] = staffLoansApi.useRecordLoanRepaymentMutation();
  const permission = usePermissionAction(keys.repay);
  const most = Math.round((loan.balance - loan.inPayroll) * 100) / 100;
  const form = useForm<RepayValues>({ resolver: zodResolver(repaySchema(most)), defaultValues: { amount: Number.NaN, paidOn: new Date(), reference: "" } });
  const submit = useSave<RepayValues>(async (values) => values.paidOn ? record({ id: loan.id, amount: values.amount, paidOn: sentDay(values.paidOn), reference: values.reference }) : {}, "Repayment recorded", onClose, permission.check);
  return <SettingsFormDialog title={`Record money paid by ${loan.employeeName}`} description={`For cash or a transfer outside payroll. At most ${money(most)} can be paid by hand. The last months get smaller or end.`} form={form} fields={repayFields}
    saving={recording.isLoading} message={submit.message} submitLabel="Record repayment" onClose={onClose} onSubmit={submit.submit} />;
}
