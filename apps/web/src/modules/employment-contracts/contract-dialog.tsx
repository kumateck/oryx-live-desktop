import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, monthsAfter, sentDay, sentDayOrNull, writtenDay } from "@/shared/hr/hr-records";
import { ContractKind, contractKinds, contractPermissions as keys, contractsApi, type Contract, type ContractFile, type EmploymentRules } from "@/shared/hr/contracts-api";

const kinds = [ContractKind.Permanent, ContractKind.FixedTerm, ContractKind.Temporary];
const kindOf = (value: string | null) => kinds.find((kind) => String(kind) === value);
export const contractFormSchema = z.object({
  kind: z.string().nullable().refine((value): boolean => kindOf(value) !== undefined, "Choose the type of contract"), start: dated("Choose the first day"), end: z.date().nullable(), probation: z.date().nullable(),
  note: z.string().max(1000, "Keep the note under 1000 characters"),
}).superRefine((values, context) => {
  const permanent = kindOf(values.kind) === ContractKind.Permanent;
  if (!permanent && !values.end) context.addIssue({ code: "custom", path: ["end"], message: "Choose the last day" });
  if (!permanent && values.start && values.end && values.end < values.start) context.addIssue({ code: "custom", path: ["end"], message: "This must be on or after the first day" });
  if (values.start && values.probation && (values.probation < values.start || (!permanent && values.end && values.probation > values.end))) context.addIssue({ code: "custom", path: ["probation"], message: "The probation must end within the contract" });
});
type Values = z.infer<typeof contractFormSchema>;

/** The company's usual last day for a contract that starts on this day. */
export const usualEnd = (kind: ContractKind | undefined, start: Date, rules: EmploymentRules): Date | null => {
  if (kind === undefined || kind === ContractKind.Permanent) return null;
  const end = monthsAfter(start, kind === ContractKind.FixedTerm ? rules.fixedTermMonths : rules.temporaryMonths);
  end.setDate(end.getDate() - 1);
  return end;
};

/** Records the next contract, or corrects the current one. */
export function ContractDialog({ file, contract, onClose }: { file: ContractFile; contract: Contract | null; onClose: () => void }) {
  const [create, creating] = contractsApi.useCreateContractMutation();
  const [update, updating] = contractsApi.useUpdateContractMutation();
  const permission = usePermissionAction(contract ? keys.edit : keys.add);
  const first = file.contracts.length === 0;
  const form = useForm<Values>({ resolver: zodResolver(contractFormSchema), defaultValues: contract
    ? { kind: String(contract.kind), start: writtenDay(contract.startDate), end: writtenDay(contract.endDate), probation: writtenDay(contract.probationEndDate), note: contract.note ?? "" }
    : { kind: null, start: first ? writtenDay(file.dateEmployed) : new Date(), end: null, probation: null, note: "" } });
  const [kind, start] = useWatch({ control: form.control, name: ["kind", "start"] });
  const permanent = kindOf(kind) === ContractKind.Permanent;
  const { rules } = file;
  // A new contract starts from the company's usual lengths until the person types their own.
  useEffect(() => {
    const picked = kindOf(kind);
    if (contract || !start || picked === undefined) return;
    if (!form.getFieldState("end").isTouched) form.setValue("end", usualEnd(picked, start, rules));
    if (!form.getFieldState("probation").isTouched) form.setValue("probation", first && picked !== ContractKind.Temporary && rules.probationMonths > 0 ? monthsAfter(start, rules.probationMonths) : null);
  }, [kind, start, contract, first, rules, form]);
  const fields: WizardField<Values>[] = [
    { type: InputTypes.RADIO, name: "kind", label: "Type of contract", required: true, className: "md:col-span-2", options: kinds.map((item) => ({ value: String(item), label: contractKinds[item] ?? "" })) },
    { type: InputTypes.DATE, name: "start", label: "First day", required: true },
    ...(permanent ? [] : [{ type: InputTypes.DATE, name: "end", label: "Last day", required: true } satisfies WizardField<Values>]),
    { type: InputTypes.DATE, name: "probation", label: "Probation ends", disabled: Boolean(contract?.confirmedOn), description: contract?.confirmedOn ? "Already confirmed." : "Leave blank if there is no probation." },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2" },
  ];
  const submit = useSave<Values>(async (values) => {
    const picked = kindOf(values.kind);
    if (picked === undefined || !values.start) return {};
    const body = { employeeId: file.employeeId, kind: picked, startDate: sentDay(values.start), endDate: picked === ContractKind.Permanent ? null : sentDayOrNull(values.end), probationEndDate: sentDayOrNull(values.probation), note: values.note.trim() || null };
    return contract ? update({ id: contract.id, body }) : create(body);
  }, contract ? "Contract corrected" : "Contract recorded", onClose, permission.check);
  return <SettingsFormDialog title={contract ? "Correct this contract" : `New contract for ${file.employeeName}`} form={form} fields={fields} saving={creating.isLoading || updating.isLoading} message={submit.message}
    description={contract ? "Use this only to fix a mistake. Record a new contract when the terms change." : first ? "The first contract recorded for this person." : "The current contract closes on the first day of this one and stays in the history."}
    submitLabel={contract ? "Save contract" : "Record contract"} onClose={onClose} onSubmit={submit.submit} />;
}
