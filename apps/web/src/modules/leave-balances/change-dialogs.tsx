import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { daysText, leaveBalanceApi, leaveBalancePermissions as keys, leaveYearLabel, type LeaveBalance, type LeaveStatement } from "@/shared/leave/leave-balance-api";

const decimals = (value: number): boolean => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
export const adjustSchema = z.object({
  days: z.number({ error: "Enter the days to add or remove" }).min(-366, "Enter up to 366 days").max(366, "Enter up to 366 days").refine((value) => value !== 0, "Enter a number other than 0").refine(decimals, "Use at most two decimals"),
  reason: z.string().trim().min(1, "Say why the balance changes").max(400, "Keep the reason under 400 characters"),
});
type AdjustValues = z.infer<typeof adjustSchema>;
const adjustFields: WizardField<AdjustValues>[] = [
  { type: InputTypes.NUMBER, name: "days", label: "Days", required: true, min: -366, max: 366, step: 0.5, description: "Enter a minus number to remove days, for example -2." },
  { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 3, className: "md:col-span-2", description: "Shown on the person's leave record." },
];

export function AdjustDialog({ balance, onClose }: { balance: LeaveBalance; onClose: () => void }) {
  const [adjust, saving] = leaveBalanceApi.useAdjustLeaveBalanceMutation();
  const permission = usePermissionAction(keys.adjust);
  const form = useForm<AdjustValues>({ resolver: zodResolver(adjustSchema), defaultValues: { days: Number.NaN, reason: "" } });
  const submit = useSave<AdjustValues>((values) => adjust({ employeeId: balance.employeeId, ...values }), "Leave balance changed", onClose, permission.check);
  return <SettingsFormDialog title="Add or remove days" description={`${balance.employeeName} has ${daysText(balance.balance)} left. The change is added to the current leave year and stays on the record.`}
    form={form} fields={adjustFields} saving={saving.isLoading} submitDisabled={!permission.allowed} message={submit.message} submitLabel="Save change" onClose={onClose} onSubmit={submit.submit} />;
}

/** The Labour Act gives at least 15 working days a year. The server refuses less as well. */
export const yearlyDaysSchema = z.object({ days: z.number({ error: "Enter the days a year" }).int("Enter whole days").min(15, "The law gives at least 15 days a year").max(366, "Enter up to 366 days") });
type YearlyValues = z.infer<typeof yearlyDaysSchema>;
const yearlyFields: WizardField<YearlyValues>[] = [
  { type: InputTypes.NUMBER, name: "days", label: "Days a year", required: true, min: 15, max: 366, step: 1, description: "Used instead of the grade or designation for this leave year only." },
];

export function YearlyDaysDialog({ statement, onClose }: { statement: LeaveStatement; onClose: () => void }) {
  const { balance, entitlementId } = statement;
  const [save, saving] = leaveBalanceApi.useSetLeaveDaysPerYearMutation();
  const permission = usePermissionAction(entitlementId ? keys.editEntitlement : keys.addEntitlement);
  const form = useForm<YearlyValues>({ resolver: zodResolver(yearlyDaysSchema), defaultValues: { days: balance.daysPerYear } });
  const submit = useSave<YearlyValues>((values) => save({ entitlementId, employeeId: balance.employeeId, year: balance.year, daysAllowed: values.days }), "Days a year saved", onClose, permission.check);
  return <SettingsFormDialog title={`Days a year for ${leaveYearLabel(balance.year, statement.yearStart)}`} description={`${balance.employeeName}. More days are added to the balance. Days already given are never taken back.`}
    form={form} fields={yearlyFields} saving={saving.isLoading} submitDisabled={!permission.allowed} message={submit.message} submitLabel="Save days" onClose={onClose} onSubmit={submit.submit} />;
}
