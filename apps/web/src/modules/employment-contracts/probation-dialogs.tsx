import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, sentDay } from "@/shared/hr/hr-records";
import { contractPermissions as keys, contractsApi } from "@/shared/hr/contracts-api";

const confirmSchema = z.object({ date: dated("Choose the day") });
type ConfirmValues = z.infer<typeof confirmSchema>;
export function ConfirmProbationDialog({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const [confirm, confirming] = contractsApi.useConfirmProbationMutation();
  const permission = usePermissionAction(keys.confirm);
  const form = useForm<ConfirmValues>({ resolver: zodResolver(confirmSchema), defaultValues: { date: new Date() } });
  const fields: WizardField<ConfirmValues>[] = [{ type: InputTypes.DATE, name: "date", label: "Confirmed on", required: true, maxDate: new Date() }];
  const submit = useSave<ConfirmValues>(async (values) => values.date ? confirm({ id, date: sentDay(values.date) }) : {}, "Employee confirmed", onClose, permission.check);
  return <SettingsFormDialog title={`Confirm ${name}?`} description="Their probation ends and they stay on the same contract." form={form} fields={fields} saving={confirming.isLoading} message={submit.message} submitLabel="Confirm employee" onClose={onClose} onSubmit={submit.submit} />;
}

const extendSchema = z.object({ date: dated("Choose the new last day"), reason: z.string().trim().min(1, "Say why").max(200, "Keep the reason under 200 characters") });
type ExtendValues = z.infer<typeof extendSchema>;
export function ExtendProbationDialog({ id, name, ends, onClose }: { id: string; name: string; ends: Date | null; onClose: () => void }) {
  const [extend, extending] = contractsApi.useExtendProbationMutation();
  const permission = usePermissionAction(keys.confirm);
  const form = useForm<ExtendValues>({ resolver: zodResolver(extendSchema), defaultValues: { date: null, reason: "" } });
  const fields: WizardField<ExtendValues>[] = [
    { type: InputTypes.DATE, name: "date", label: "New last day of probation", required: true, ...(ends ? { minDate: new Date(ends.getFullYear(), ends.getMonth(), ends.getDate() + 1) } : {}) },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 2, className: "md:col-span-2" },
  ];
  const submit = useSave<ExtendValues>(async (values) => values.date ? extend({ id, probationEndDate: sentDay(values.date), reason: values.reason }) : {}, "Probation extended", onClose, permission.check);
  return <SettingsFormDialog title={`Extend the probation of ${name}`} description="The old date and your reason are kept in their history." form={form} fields={fields} saving={extending.isLoading} message={submit.message} submitLabel="Extend probation" onClose={onClose} onSubmit={submit.submit} />;
}
